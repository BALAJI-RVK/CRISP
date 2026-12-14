# CRISP architecture

CRISP is a single-user incident journal with a React client and an Express API backed by MongoDB. The browser talks to the API with the native Fetch API. The API validates and allowlists request data before it reaches the Mongoose model. There is no authentication; keep this app on a local machine or behind controlled access.

## Components

- `client/src/pages` owns the archive, incident editor, and incident detail screens.
- `client/src/components` contains reusable interface pieces such as the header, status and severity labels, list rows, form fields, and timeline.
- `client/src/services` contains the API client so pages do not construct request URLs or parse responses independently.
- `server/app.js` configures Express middleware and routes without opening a port, so tests can import the app.
- `server/server.js` loads configuration, connects to MongoDB, and only then starts the HTTP listener.
- `server/routes` maps HTTP paths to controller actions. `server/controllers` applies the request and response flow. `server/validators` checks incoming fields, while `server/middleware` handles validation and unexpected errors.
- `server/models/Incident.js` defines the single `incidents` collection and its embedded investigation entries.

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

The `incidents` collection stores title, description, optional error message, severity, status, normalized tags, an embedded `timeline`, optional root cause and resolution, `resolvedAt`, and Mongoose `createdAt`/`updatedAt` timestamps. Each timeline entry has a generated ObjectId, a required note, and a server-generated timestamp. Embedding notes keeps the investigation history with its incident and lets a single incident response include its complete case file.

## API contract

All API responses use `{ success, data }` for successful JSON requests and `{ success: false, message, errors }` for errors. Deletion returns `204 No Content` with no body. The frontend must not attempt to parse a body from a 204 response.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Report API and database availability |
| `GET /api/incidents` | List most recently updated incidents; supports `search`, `status`, `severity`, and `tag` |
| `GET /api/incidents/stats` | Global total, active, and resolved counts, independent of list filters |
| `GET /api/incidents/:id` | Retrieve one incident |
| `POST /api/incidents` | Create an incident |
| `PATCH /api/incidents/:id` | Update allowlisted fields without replacing its timeline |
| `DELETE /api/incidents/:id` | Delete an incident |
| `POST /api/incidents/:id/timeline` | Append one investigation note |

The stats route is registered before the dynamic `:id` route. Search text is escaped before regular-expression use. MongoDB filters and updates are assembled from validated values rather than passing request objects directly to Mongoose.

## Business rules

- Title and description must contain non-whitespace text. Severity is `low`, `medium`, `high`, or `critical`; status is `open`, `investigating`, or `resolved`.
- Tags are trimmed, normalized, deduplicated, and limited to 10 values of at most 30 characters each.
- A resolved incident requires a nonempty root cause and resolution. The server sets `resolvedAt`, preserves it for edits to an already resolved incident, and clears it when the incident is reopened.
- Reopening does not erase notes, root cause, or resolution. General incident updates cannot replace the timeline; notes are appended through the timeline endpoint.
- IDs are validated before database lookup. Protected fields such as `_id`, timestamps, and `resolvedAt` are controlled by the server.

## Security and operational notes

Helmet adds standard HTTP security headers, CORS allows the configured client origin, and JSON request bodies have a size limit. CORS is a browser policy, not authentication. The application has no accounts or authorization and is intended for local or controlled demonstration use, not unrestricted public deployment. Secrets belong in ignored `.env` files; only placeholder values belong in `.env.example` files. Tests must use a separately configured database and must never clear an unverified application database.

## Tradeoffs

The application uses a small MVC-inspired layout and keeps business rules close to the API handlers and model. It avoids a separate service layer, client state framework, and heavyweight UI library to make the code easier to follow in an internship assessment. The embedded timeline is practical for a personal journal; a high-volume multi-user product might need separate event storage and access control.
