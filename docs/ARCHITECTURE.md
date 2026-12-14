# CRISP architecture

CRISP is a single-user incident journal with a React client and an Express API backed by MongoDB. The browser talks to the API with the native Fetch API. The API validates and allowlists request data before it reaches the Mongoose model. There is no authentication; keep this app on a local machine or behind controlled access.

## Components

- `client/src/pages` owns the archive, incident editor, incident detail, Insights, and About screens.
- `client/src/components` contains reusable interface pieces such as the header, status and severity labels, and incident rows. The timeline and forms remain close to their page-level interactions.
- `client/src/services` contains the API client and native Markdown export so pages do not construct request URLs or download content independently.
- `server/app.js` configures Express middleware and routes without opening a port, so tests can import the app.
- `server/server.js` loads configuration, connects to MongoDB, and only then starts the HTTP listener.
- `server/routes` maps HTTP paths to controller actions. `server/controllers` applies the request and response flow. `server/validators` checks incoming fields, while `server/middleware` handles validation and unexpected errors.
- `server/models/Incident.js` defines the single `incidents` collection and its embedded investigation entries.
- `server/utils` holds deterministic keyword similarity and the response formatting for aggregated insights.

## Request lifecycle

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

## Data model

The `incidents` collection stores title, description, optional error message, severity, status, normalized tags, an embedded `timeline`, optional root cause, resolution, and prevention notes, `resolvedAt`, and Mongoose `createdAt`/`updatedAt` timestamps. Prevention notes are optional and default to an empty string, so older MongoDB records remain usable. Each timeline entry has a generated ObjectId, a required note, and a server-generated timestamp. Embedding notes keeps the investigation history with its incident and lets a single incident response include its complete case file.

## API contract

All API responses use `{ success, data }` for successful JSON requests and `{ success: false, message, errors }` for errors. Deletion returns `204 No Content` with no body. The frontend must not attempt to parse a body from a 204 response.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Report API and database availability |
| `GET /api/incidents` | List most recently updated incidents; supports `search`, `status`, `severity`, and `tag` |
| `GET /api/incidents/stats` | Global total, active, and resolved counts, independent of list filters |
| `GET /api/incidents/insights` | MongoDB-aggregated counts, resolution rate, elapsed resolution time, severity distribution, and frequent tags |
| `POST /api/incidents/similar` | Validate entered incident fields and return up to three scored archive matches |
| `GET /api/incidents/:id` | Retrieve one incident |
| `POST /api/incidents` | Create an incident |
| `PATCH /api/incidents/:id` | Update allowlisted fields without replacing its timeline |
| `DELETE /api/incidents/:id` | Delete an incident |
| `POST /api/incidents/:id/timeline` | Append one investigation note |

The stats route is registered before the dynamic `:id` route. Search text is escaped before regular-expression use. MongoDB filters and updates are assembled from validated values rather than passing request objects directly to Mongoose.

## Similar incident scoring

`server/utils/incidentSimilarity.js` normalizes text with Unicode normalization and lowercasing, extracts unique letter and number tokens, and removes common words and generic error terms. It compares corresponding fields: shared title tokens score 3 each, shared error-message tokens 3, exact normalized tags 2, and shared description tokens 1. Zero-score records are removed. Results sort by score, resolved status as a tie-breaker, then most recently updated, and are capped at three. The client debounces requests and aborts stale requests. Matching keywords are returned for display. This is transparent keyword overlap; it does not infer meaning, synonyms, or root cause, and its score is not a confidence percentage.

## Engineering insights

`GET /api/incidents/insights` uses a MongoDB `$facet` aggregation for counts, severity, frequent tags, and average resolution duration. Resolution rate is `resolved / total * 100`; it is zero when total is zero. Average elapsed resolution time uses `resolvedAt - createdAt` for resolved records with valid dates and non-negative durations. Missing timestamps are excluded, and an empty set yields a null average. This is calendar elapsed time, not hands-on debugging time. The page renders counts with CSS bars and no chart library.

## Prevention and Markdown export

`preventionNotes` is an optional, trimmed string up to 5,000 characters. It is included in field allowlists, validation, search, create/edit forms, incident details, and Markdown export. The schema default supports existing records with no stored value.

The detail page creates a Markdown document with native `Blob` and object URL APIs. It includes incident metadata, description, error output, timestamped timeline, root cause, resolution, prevention notes, and dates. The code-fence length grows beyond any backtick run in the error text so multiline output is not truncated by Markdown formatting. The filename is restricted to safe ASCII characters and includes a short record identifier.

## Product philosophy and navigation

CRISP means Capture, Resolve, Investigate, Store, Prevent. These words describe the product philosophy, not a required step-by-step workflow. Journal and Insights appear in the small top navigation; About CRISP is available in the footer. The wordmark returns to the journal.

## Business rules

- Title and description must contain non-whitespace text. Severity is `low`, `medium`, `high`, or `critical`; status is `open`, `investigating`, or `resolved`.
- Tags are trimmed, normalized, deduplicated, and limited to 10 values of at most 30 characters each. Optional prevention notes are limited to 5,000 characters.
- A resolved incident requires a nonempty root cause and resolution. The server sets `resolvedAt`, preserves it for edits to an already resolved incident, and clears it when the incident is reopened.
- Reopening does not erase notes, root cause, or resolution. General incident updates cannot replace the timeline; notes are appended through the timeline endpoint.
- IDs are validated before database lookup. Protected fields such as `_id`, timestamps, and `resolvedAt` are controlled by the server.

## Security and operational notes

Helmet adds standard HTTP security headers, CORS allows the configured client origin, and JSON request bodies have a size limit. CORS is a browser policy, not authentication. The application has no accounts or authorization and is intended for local or controlled demonstration use, not unrestricted public deployment. Secrets belong in ignored `.env` files; only placeholder values belong in `.env.example` files. Tests must use a separately configured database and must never clear an unverified application database.

## Tradeoffs

The application uses a small MVC-inspired layout and keeps business rules close to the API handlers and model. It avoids a separate service layer, client state framework, and heavyweight UI library to make the code easier to follow in an internship assessment. The embedded timeline is practical for a personal journal; a high-volume multi-user product might need separate event storage and access control.
