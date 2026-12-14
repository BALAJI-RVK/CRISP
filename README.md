# crisp.

**Fix it once. Know it forever.**

CRISP is a personal developer incident journal. It gives recurring software errors a searchable home with the original problem, investigation, root cause, resolution, and prevention notes kept together.

## The problem and the approach

Debugging knowledge often gets scattered across browser tabs, conversations, and personal notes. CRISP records that knowledge as structured incident reports, then makes earlier investigations easy to find when a similar problem returns.

The name describes the product philosophy, not a required sequence:

- **C — Capture:** Document the problem before details are lost.
- **R — Resolve:** Find and record an effective solution.
- **I — Investigate:** Understand the underlying cause, not just the symptoms.
- **S — Store:** Preserve debugging knowledge for future reference.
- **P — Prevent:** Learn from incidents to reduce recurrence.

Every problem leaves behind knowledge worth preserving.

## Features

- Create, list, view, edit, and delete incidents.
- Capture descriptions, error output, severity, status, tags, and optional prevention notes.
- Add a timestamped investigation timeline.
- Record root cause and resolution; the server manages resolution timestamps.
- Find earlier incidents with search and status, severity, and tag filters.
- Get up to three similar incident suggestions while creating a report.
- Review MongoDB-backed engineering insights: incident counts, resolution rate, elapsed resolution time, severity, and common tags.
- Export case files as Markdown.
- Use the responsive archive, incident editor, case file, Insights, and About CRISP pages.

This is a focused single-user MVP. It has no authentication and is intended for local or controlled demonstration use, not unrestricted public deployment.

## Technology

- **Client:** React, Vite, JavaScript, React Router, native Fetch API, plain CSS.
- **Server:** Node.js, Express, Express Validator, Helmet, CORS, dotenv.
- **Database:** MongoDB with Mongoose; local MongoDB or Atlas through `MONGODB_URI`.
- **Tests:** Node's built-in test runner and Supertest.

## Architecture

The browser calls the Express JSON API. Express validates and allowlists requests, controllers apply incident rules, and Mongoose persists incidents in the `incidents` collection. Investigation notes are embedded in each incident so one case-file response contains its complete timeline.

```mermaid
flowchart LR
  Browser[React + Vite client] -->|JSON over HTTP| API[Express API]
  API --> Validate[Validators and business rules]
  Validate --> Controller[Incident controllers]
  Controller --> Model[Mongoose Incident model]
  Model --> DB[(MongoDB incidents collection)]
  Tests[Node test runner + Supertest] --> API
```

The API and feature design are described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md), and [docs/INSIGHTS.md](docs/INSIGHTS.md).

## Project structure

```text
.
├── .gitignore
├── AGENTS.md
├── package.json
├── package-lock.json
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── src/components/       # Header, status/severity, incident row
│   ├── src/pages/            # Archive, editor, details, Insights, About
│   ├── src/services/         # Fetch client and Markdown export
│   ├── src/styles/           # Japanese editorial design system
│   └── tests/                 # Markdown export tests
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── config/                # MongoDB connection
│   ├── controllers/           # Incident and Insights endpoints
│   ├── middleware/            # Validation and centralized errors
│   ├── models/                # Mongoose incident schema
│   ├── routes/                # REST API routes
│   ├── scripts/               # Optional demo seeding
│   ├── tests/                 # API integration and pure unit tests
│   ├── utils/                 # Similarity and Insights calculations
│   ├── validators/            # Request allowlists and limits
│   ├── app.js                 # Importable Express application
│   └── server.js              # Connects MongoDB before listening
└── docs/                      # Architecture, API, design, tests, limits, screenshots
```

## Install and run (Windows PowerShell)

Prerequisites: Node.js 20.19 or newer, npm, and a reachable MongoDB database.

From the repository folder:

```powershell
Set-Location C:\Users\rvkba\Desktop\Crisp
npm run install:all
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
notepad server\.env
```

Set `MONGODB_URI` in `server\.env` to a local or Atlas database. The example points to local MongoDB at `127.0.0.1:27017`; that MongoDB service must be running or the value must be replaced with an Atlas URI. The API waits for MongoDB to connect before listening on port 5000. For Atlas, allow your current IP in Network Access and URL encode reserved characters in the password. Never paste credentials into source code or documentation.

Start the frontend and backend together:

```powershell
npm run dev
```

To start each separately, use two PowerShell windows:

```powershell
Set-Location C:\Users\rvkba\Desktop\Crisp\server
npm run dev
```

```powershell
Set-Location C:\Users\rvkba\Desktop\Crisp\client
npm run dev
```

Open `http://localhost:5173`. Confirm API readiness with:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Build the frontend with `npm run build`. Optional fictional demo records can be added with `npm run seed`; existing records are not removed.

## Environment variables

`server/.env.example` contains safe defaults:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/crisp
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

`client/.env.example`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Integration tests use a separate `TEST_MONGODB_URI`; see [docs/TESTING.md](docs/TESTING.md). Real `.env` files are ignored by Git. CORS is not authentication.

## API overview

All routes use `/api`. JSON responses use `{ "success": true, "data": ... }` on success and `{ "success": false, "message": ..., "errors": [] }` on errors. Deletion returns an empty `204 No Content` response.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | MongoDB readiness |
| GET | `/api/incidents` | List, search, and filter reports |
| GET | `/api/incidents/stats` | Global counts for the archive |
| GET | `/api/incidents/insights` | Aggregated engineering insights |
| POST | `/api/incidents/similar` | Find similar existing reports |
| GET | `/api/incidents/:id` | Read one report |
| POST | `/api/incidents` | Create a report |
| PATCH | `/api/incidents/:id` | Update allowlisted fields |
| DELETE | `/api/incidents/:id` | Delete a report |
| POST | `/api/incidents/:id/timeline` | Add an investigation note |

See [docs/API.md](docs/API.md) for request and response details.

## Similar incident detection and Insights

Similar suggestions use deterministic keyword overlap: title matches score 3, error-message matches 3, exact normalized tag matches 2, and description matches 1. Common words are removed; zero-score incidents are excluded. Results are capped at three, with resolved incidents preferred for ties. This does not infer meaning or synonyms and displays matching words rather than confidence percentages.

Engineering Insights are calculated from MongoDB records. Resolution rate is resolved incidents divided by total incidents. Average elapsed resolution time uses `resolvedAt - createdAt` for resolved records with valid timestamps; it is calendar elapsed time, not hands-on debugging time. The page uses simple CSS bars, not a chart library. Details and limitations are in [docs/INSIGHTS.md](docs/INSIGHTS.md).

## Screenshots

Genuine screenshots are not yet captured. The browser origin approval was previously declined, so no screenshots are included. Capture the pages and save them under `docs/screenshots/` using the filenames listed in [docs/screenshots/README.md](docs/screenshots/README.md). Add relative Markdown image links here after capturing them.

## Testing and verification

Run all dependency-free and database-backed test suites with:

```powershell
npm test
```

Without `TEST_MONGODB_URI`, database integration tests are skipped; the pure similarity, Insights formatting, and Markdown tests still run. Integration tests clear their test collection, so configure a separate disposable database whose name contains `test` and is different from `MONGODB_URI` before running them. Never point it at valuable data.

Verified on 2026-12-14: six server utility tests and two client Markdown tests passed; the database-backed API suite was skipped because `TEST_MONGODB_URI` was not configured. The production build completed successfully with Vite 6.4.6. No database-backed assertions or browser visual checks are claimed as completed. See [docs/TESTING.md](docs/TESTING.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Insights and similarity methods](docs/INSIGHTS.md)
- [Design system](docs/DESIGN.md)
- [Testing](docs/TESTING.md)
- [Known limitations](docs/KNOWN-LIMITATIONS.md)
- [Code0 experience log](docs/CODE0-EXPERIENCE.md)

## Known limitations

- Single-user and unauthenticated; use locally or behind controlled access.
- MongoDB must be configured and reachable; there is no localStorage or static-data fallback.
- Similarity is keyword overlap and cannot understand semantics or synonyms.
- Average resolution duration is elapsed time, not active debugging time.
- Database integration and visual browser verification remain pending until configured and captured.
- Code0 activities remain pending until genuinely completed by the developer.

## Author

Ryali Vithala Kameswara Balaji
