# CRISP API reference

Base URL during local development: `http://localhost:5000/api`. All request bodies are JSON. The API validates allowed fields and returns consistent JSON envelopes. CORS permits `CLIENT_ORIGIN`; it does not authenticate callers.

## Responses and errors

Successful JSON responses:

```json
{ "success": true, "data": {} }
```

Errors:

```json
{ "success": false, "message": "Please check the request.", "errors": [{ "field": "title", "message": "title is required." }] }
```

Common status codes: `200` read/update, `201` create, `204` delete (empty body), `400` invalid request or ID, `404` missing incident/route, `413` JSON body too large, `503` database unavailable, and `500` unexpected server failure. Internal stack traces and credentials are not returned.

## Endpoints

### `GET /health`

Returns `{ "success": true, "data": { "status": "ok" } }` when Mongoose is connected. Returns `503` with a database-unavailable message otherwise.

### `GET /incidents`

Returns incidents sorted by most recently updated first. Optional query parameters:

| Parameter | Meaning |
|---|---|
| `search` | Case-insensitive escaped text search across title, description, error message, tags, root cause, resolution, and prevention notes |
| `status` | `open`, `investigating`, or `resolved` |
| `severity` | `low`, `medium`, `high`, or `critical` |
| `tag` | One normalized tag |

Example: `/api/incidents?search=mongodb&status=resolved`.

### `GET /incidents/stats`

Returns global, unfiltered counts: `{ "total": 4, "active": 2, "resolved": 2 }`. Active means open or investigating.

### `GET /incidents/insights`

Returns MongoDB-aggregated values:

```json
{
  "success": true,
  "data": {
    "total": 4,
    "active": 2,
    "resolved": 2,
    "resolutionRate": 50,
    "averageElapsedResolutionMs": 3600000,
    "resolvedWithTimestamps": 2,
    "severityDistribution": [
      { "severity": "low", "count": 0 },
      { "severity": "medium", "count": 1 },
      { "severity": "high", "count": 2 },
      { "severity": "critical", "count": 1 }
    ],
    "topTags": [{ "tag": "mongodb", "count": 3 }]
  }
}
```

`averageElapsedResolutionMs` is `null` if no resolved record has usable timestamps. `severityDistribution` always includes the four supported levels. `topTags` contains up to eight tags.

### `POST /incidents/similar`

Compares an unsaved report to existing incidents and returns up to three positive-score matches, including `matchingKeywords` for each. At least one nonblank input is required.

```json
{
  "title": "MongoDB connection timeout",
  "errorMessage": "MongooseServerSelectionError: server selection timed out",
  "description": "The API stopped connecting after a network change.",
  "tags": ["mongodb", "network"]
}
```

Field limits: title 120 characters, error message 10,000, description 5,000, up to 10 tags of at most 30 characters. Unknown fields are rejected. Results contain `_id`, `title`, `status`, `severity`, and `matchingKeywords`; a UI link uses `_id` to open the prior investigation.

Example response:

```json
{
  "success": true,
  "data": [{
    "_id": "507f1f77bcf86cd799439011",
    "title": "MongoDB connection timeout",
    "status": "resolved",
    "severity": "high",
    "matchingKeywords": ["mongodb", "timeout"]
  }]
}
```

### `GET /incidents/:id`

Returns one incident including the embedded timeline and timestamps. Malformed MongoDB ObjectIds return `400`; valid IDs with no record return `404`.

### `POST /incidents`

Creates an incident. Required: `title` (1–120 chars) and `description` (1–5,000 chars), both non-whitespace. Optional: `errorMessage` (10,000 max), `severity`, `status`, `tags`, `rootCause`, `resolution`, and `preventionNotes` (each 5,000 max). Defaults are medium severity and open status. Tags are trimmed, lowercased, deduplicated, and capped at 10 values. Resolved reports require nonblank root cause and resolution; `resolvedAt` is assigned by the server.

Example:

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

Created responses use HTTP `201` and return the incident document in `data`.

### `PATCH /incidents/:id`

Updates only allowlisted incident fields; the existing timeline cannot be replaced through this route. Partial updates are checked against the resulting state. Reopening clears `resolvedAt` but preserves notes and resolution text. Editing an already-resolved incident preserves its resolution date. Protected fields such as `_id`, timestamps, `resolvedAt`, and `timeline` are rejected.

### `DELETE /incidents/:id`

Deletes the record and returns `204 No Content`; there is no response body.

### `POST /incidents/:id/timeline`

Adds one note to the embedded timeline. Notes must contain non-whitespace text and be no longer than 3,000 characters. The server generates the entry ObjectId and timestamp.

```json
{ "note": "Compared the deployment allowlist with the host address." }
```
