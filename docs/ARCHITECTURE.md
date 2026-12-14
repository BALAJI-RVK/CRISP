# CRISP architecture

CRISP is a single-user incident journal with a React client and an Express API backed by MongoDB. The browser communicates with the API using the native Fetch API. The API validates and allowlists request payloads before they reach the Mongoose model. There is no authentication; run CRISP locally or behind controlled access.

## System architecture

```mermaid
flowchart LR
  User([Developer]) --> Client[React + Vite Frontend]
  Client -->|Fetch JSON over HTTP| API[Express API]
  API --> HelmetCors[Helmet + CORS]
  HelmetCors --> Validators[express-validator & Allowlists]
  Validators --> Controllers[Incident & Insights Controllers]
  Controllers --> Utils[Similarity & Insights Utilities]
  Controllers --> Model[Mongoose Incident Model]
  Model --> DB[(MongoDB Atlas / Local MongoDB)]
```

## Frontend component organization

- `client/src/App.jsx` defines routes (`/`, `/incidents/new`, `/insights`, `/about`, `/incidents/:id/edit`, `/incidents/:id`) and wraps pages with `Header` and the footer.
- `client/src/pages` owns page-level state and interactions:
  - `ArchivePage.jsx`: global stats strip, debounced search and filter bar, and incident list.
  - `IncidentFormPage.jsx`: create/edit form, field-level validation rendering, and live debounced similar-incident lookup (create mode only).
  - `IncidentDetailPage.jsx`: case-file display, Markdown export trigger, chronological timeline note submission, and deletion confirmation.
  - `InsightsPage.jsx`: summary metrics, elapsed resolution time, severity distribution bars, and top tags.
  - `AboutPage.jsx`: CRISP philosophy and author attribution.
- `client/src/components` holds reusable UI primitives (`Header`, `Status`, `Severity`, `ErrorState`, `PageIntro`, `IncidentRow`).
- `client/src/services` isolates HTTP requests (`api.js`) and client-side `.md` export generation (`incidentExport.js`).

## Backend request lifecycle

```mermaid
sequenceDiagram
    actor Developer
    participant UI as React client
    participant API as Express API
    participant Validation as Validators
    participant DB as MongoDB / Mongoose
    Developer->>UI: Search, edit, or record an incident
    UI->>API: Fetch request with JSON
    API->>Validation: Check allowed fields and values
    Validation-->>API: Validated input or readable 400 response
    API->>DB: Query or persist validated fields
    DB-->>API: Incident document(s)
    API-->>UI: Consistent JSON response
    UI-->>Developer: Updated archive, detail, or feedback state
```

- `server/app.js` configures Helmet, CORS origin checks, `express.json({ limit: '1mb' })`, `/api/health`, `/api/incidents`, 404 fallback, and centralized error handling without binding a port so tests can import `app` directly.
- `server/server.js` loads `.env`, awaits `connectDatabase()`, and starts listening only after MongoDB connects.
- `server/routes/incidentRoutes.js` mounts fixed routes (`/stats`, `/insights`, `/similar`) before dynamic `/:id` routes.

## API design and data validation

- All endpoints return `{ success: true, data }` on success or `{ success: false, message, errors }` on failure, except `DELETE /api/incidents/:id` which returns `204 No Content`.
- `server/validators/incidentValidator.js` explicitly allowlists body keys (`title`, `description`, `errorMessage`, `severity`, `status`, `tags`, `rootCause`, `resolution`, `preventionNotes`), rejects protected fields (`_id`, `timeline`, `resolvedAt`, `createdAt`, `updatedAt`), validates MongoDB ObjectIds, and checks length/enum bounds before controllers execute.
- `search` query inputs are regex-escaped (`escapeRegex`) before constructing `RegExp`.

## MongoDB schema

`server/models/Incident.js` defines the `incidents` collection with `strict: 'throw'` and automatic `createdAt`/`updatedAt` timestamps:

| Field | Type | Constraints / Defaults |
|---|---|---|
| `title` | `String` | Required, trimmed, max `120` chars |
| `description` | `String` | Required, trimmed, max `5000` chars |
| `errorMessage` | `String` | Optional, trimmed, max `10000` chars, default `''` |
| `severity` | `String` | Enum `low`, `medium`, `high`, `critical` (default `medium`) |
| `status` | `String` | Enum `open`, `investigating`, `resolved` (default `open`) |
| `tags` | `[String]` | Trimmed, normalized lowercase, deduplicated, max `10` items of `30` chars |
| `timeline` | `[TimelineEntry]` | Embedded subdocuments `{ _id, note (max 3000), createdAt }` |
| `rootCause` | `String` | Trimmed, max `5000` chars, default `''` (required when `resolved`) |
| `resolution` | `String` | Trimmed, max `5000` chars, default `''` (required when `resolved`) |
| `preventionNotes` | `String` | Optional, trimmed, max `5000` chars, default `''` |
| `resolvedAt` | `Date \| null` | Server-managed (`null` unless `status === 'resolved'`) |

## Error handling

- `server/middleware/validate.js` converts `express-validator` errors into `400` responses with `{ field, message }` entries.
- `server/middleware/errorHandler.js` maps:
  - `entity.too.large` -> `413`
  - Mongoose `ValidationError` and `StrictModeError` -> `400`
  - Disconnected Mongoose selection errors -> `503`
  - Unhandled exceptions -> `500` with generic message (stack traces and credentials are never sent to clients).

## Incident lifecycle

```mermaid
stateDiagram-v2
    [*] --> open : Create incident (resolvedAt = null)
    open --> investigating : PATCH status = investigating
    investigating --> resolved : PATCH status = resolved + rootCause + resolution (server sets resolvedAt)
    open --> resolved : PATCH status = resolved + rootCause + resolution (server sets resolvedAt)
    resolved --> resolved : PATCH other fields (resolvedAt preserved)
    resolved --> open : PATCH status = open (resolvedAt cleared; notes & resolution kept)
    resolved --> investigating : PATCH status = investigating (resolvedAt cleared; notes & resolution kept)
```

## Similar incident scoring, Insights, and Export

- **Similar incidents (`server/utils/incidentSimilarity.js`):** NFKC-normalized lowercase token overlap (title 3, error message 3, exact tag 2, description 1), stop-word filtering, zero-score exclusion, resolved tie-breaker, capped at 3. Client debounces 350 ms and aborts stale requests.
- **Engineering Insights (`server/utils/incidentInsights.js`):** MongoDB `$facet` aggregation for summary counts, severity counts, top 8 tags, and average `resolvedAt - createdAt` across resolved records with valid non-negative timestamps.
- **Markdown export (`client/src/services/incidentExport.js`):** Native `Blob` export with dynamic backtick fence sizing and safe ASCII filenames.

## Security considerations

- Helmet adds standard security headers, CORS limits browser origins to `CLIENT_ORIGIN`, and JSON payloads are capped at `1mb`.
- Update payloads are allowlisted and raw `req.body` / `req.query` objects are never passed directly to Mongoose filters.
- Secrets remain in gitignored `.env` files; tests require a separate `TEST_MONGODB_URI` whose database name contains `test` and differs from `MONGODB_URI`.

## Architectural decisions and trade-offs

- **Embedded timeline vs separate collection:** Embedding `timeline` inside each incident document allows single-query case-file retrieval and atomic document reads, which fits a personal journal. A high-volume multi-user system would move timeline events to a separate collection.
- **Minimal layers:** Keeps Express routes, validators, controllers, and pure utility modules straightforward to trace without service/repository boilerplate or client state libraries.
- **Lexical similarity vs embeddings:** Deterministic keyword overlap needs zero external APIs or vector infrastructure and explains matches via exact shared terms, trading semantic recall for transparency and simplicity.
