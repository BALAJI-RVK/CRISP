# CRISP API reference

Base URL during local development: `http://localhost:5000/api`. All request bodies are JSON (`Content-Type: application/json`). The API validates allowed fields and returns consistent JSON envelopes. CORS permits `CLIENT_ORIGIN`; it does not authenticate callers.

## Response envelopes and status codes

Successful JSON responses:

```json
{ "success": true, "data": {} }
```

Error responses:

```json
{
  "success": false,
  "message": "Please check the request.",
  "errors": [{ "field": "title", "message": "title is required." }]
}
```

Status codes used across the API: `200` (read/update/match), `201` (create/timeline append), `204` (delete, empty body), `400` (validation, malformed ObjectId, or protected field), `404` (missing incident or unknown route), `413` (body > `1mb`), `503` (MongoDB unavailable), and `500` (unexpected server error). Stack traces and credentials are never returned.

---

## Endpoints

### `GET /api/health`

Reports Express and Mongoose connection readiness.

- **Success (`200`):** `{ "success": true, "data": { "status": "ok" } }`
- **Unavailable (`503`):** `{ "success": false, "data": { "message": "Database is unavailable." } }`

---

### `GET /api/incidents`

Lists incidents sorted by `updatedAt` descending.

- **Query parameters (all optional):**
  - `search`: case-insensitive escaped text search across `title`, `description`, `errorMessage`, `tags`, `rootCause`, `resolution`, and `preventionNotes`.
  - `status`: `open`, `investigating`, or `resolved`.
  - `severity`: `low`, `medium`, `high`, or `critical`.
  - `tag`: single normalized tag (1–30 characters).
- **Example:** `GET /api/incidents?search=mongodb&status=resolved`
- **Response (`200`):**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "MongoDB Atlas connection timeout",
      "description": "The API failed to connect after an IP change.",
      "errorMessage": "MongooseServerSelectionError: Server selection timed out",
      "severity": "high",
      "status": "resolved",
      "tags": ["mongodb", "networking"],
      "timeline": [],
      "rootCause": "Atlas IP allowlist excluded the current host IP.",
      "resolution": "Added the current IP range in Atlas Network Access.",
      "preventionNotes": "Verify Atlas IP allowlist during deployment.",
      "resolvedAt": "2026-12-11T14:00:00.000Z",
      "createdAt": "2026-12-11T12:00:00.000Z",
      "updatedAt": "2026-12-11T14:00:00.000Z"
    }
  ]
}
```

- **Errors:** `400` on invalid filter values, `503` if database unavailable.

---

### `GET /api/incidents/stats`

Returns global unfiltered incident counts.

- **Response (`200`):**

```json
{
  "success": true,
  "data": { "total": 5, "active": 2, "resolved": 3 }
}
```

- **Errors:** `503` if database unavailable.

---

### `GET /api/incidents/insights`

Returns MongoDB `$facet`-aggregated archive metrics.

- **Response (`200`):**

```json
{
  "success": true,
  "data": {
    "total": 5,
    "active": 2,
    "resolved": 3,
    "resolutionRate": 60,
    "averageElapsedResolutionMs": 5400000,
    "resolvedWithTimestamps": 3,
    "severityDistribution": [
      { "severity": "low", "count": 1 },
      { "severity": "medium", "count": 1 },
      { "severity": "high", "count": 2 },
      { "severity": "critical", "count": 1 }
    ],
    "topTags": [
      { "tag": "express", "count": 2 },
      { "tag": "vite", "count": 2 }
    ]
  }
}
```

- **Notes:** `averageElapsedResolutionMs` is `null` if no resolved incident has valid non-negative timestamps. `topTags` returns at most 8 tags.

---

### `POST /api/incidents/similar`

Compares an unsaved incident draft against existing incidents and returns up to three positive-score matches.

- **Allowed body fields:** `title` (<= 120 chars), `errorMessage` (<= 10,000 chars), `description` (<= 5,000 chars), `tags` (<= 10 strings of <= 30 chars). At least one field must contain non-whitespace text.
- **Request:**

```json
{
  "title": "MongoDB Atlas timeout after IP change",
  "errorMessage": "MongooseServerSelectionError: ECONNREFUSED",
  "description": "",
  "tags": ["mongodb", "atlas"]
}
```

- **Response (`200`):**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "MongoDB Atlas connection timeout",
      "status": "resolved",
      "severity": "high",
      "matchingKeywords": ["mongodb", "atlas", "timeout", "econnrefused"]
    }
  ]
}
```

- **Errors:** `400` if all fields are empty, unknown fields are sent, or limits are exceeded.

---

### `GET /api/incidents/:id`

Retrieves one incident document with its embedded timeline.

- **Path parameter:** `id` (valid MongoDB ObjectId).
- **Response (`200`):** `{ "success": true, "data": { ...incident } }`
- **Errors:** `400` malformed ObjectId, `404` incident not found, `503` database unavailable.

---

### `POST /api/incidents`

Creates a new incident.

- **Validation rules:**
  - `title`: required, non-whitespace string, max `120` chars.
  - `description`: required, non-whitespace string, max `5000` chars.
  - `errorMessage`: optional string, max `10000` chars.
  - `severity`: optional `low` | `medium` | `high` | `critical` (default `medium`).
  - `status`: optional `open` | `investigating` | `resolved` (default `open`).
  - `tags`: optional array of up to `10` non-empty strings (<= `30` chars each); trimmed, lowercased, and deduplicated.
  - `rootCause`, `resolution`, `preventionNotes`: optional strings, max `5000` chars each. Both `rootCause` and `resolution` are required when `status === 'resolved'`.
  - Unknown or server-managed fields (`_id`, `timeline`, `resolvedAt`, `createdAt`, `updatedAt`) are rejected with `400`.
- **Request:**

```json
{
  "title": "MongoDB connection timeout",
  "description": "The API stopped connecting after a network change.",
  "errorMessage": "MongooseServerSelectionError: server selection timed out",
  "severity": "high",
  "status": "open",
  "tags": ["mongodb", "network"],
  "preventionNotes": "Review the network allowlist during deployment."
}
```

- **Response (`201`):** Returns the created incident document in `data`.
- **Errors:** `400` validation failure, `413` payload > 1 MB.

---

### `PATCH /api/incidents/:id`

Partially updates allowlisted incident fields. Existing `timeline` entries are never replaced via this endpoint.

- **Request:**

```json
{
  "status": "resolved",
  "rootCause": "Atlas allowlist did not include the new host IP.",
  "resolution": "Updated the Atlas Network Access allowlist."
}
```

- **Business rules:**
  - At least one allowed field must be provided.
  - Transitioning to `resolved` sets `resolvedAt` (and requires non-empty `rootCause` and `resolution`).
  - Editing an already-resolved incident preserves `resolvedAt`.
  - Reopening (`open` or `investigating`) clears `resolvedAt` to `null` while preserving `timeline`, `rootCause`, `resolution`, and `preventionNotes`.
- **Response (`200`):** `{ "success": true, "data": { ...updatedIncident } }`
- **Errors:** `400` validation/protected-field/missing-resolution error, `404` not found.

---

### `DELETE /api/incidents/:id`

Deletes an incident permanently.

- **Response (`204`):** Empty response body.
- **Errors:** `400` invalid ObjectId, `404` not found.

---

### `POST /api/incidents/:id/timeline`

Appends one timestamped investigation note to `incident.timeline`.

- **Request:**

```json
{ "note": "Compared the deployment allowlist with the host address." }
```

- **Validation rules:** Only `note` is permitted; must be a non-whitespace string up to `3000` characters. Server assigns `_id` and `createdAt`.
- **Response (`201`):** Returns the updated incident document in `data`.
- **Errors:** `400` invalid ID, blank note, or extra fields; `404` incident not found.
