# crisp.

**Fix it once. Know it forever.**

A personal developer incident journal that transforms debugging experiences into reusable engineering knowledge.

---

## CRISP Philosophy

CRISP stands for:

- **C — Capture:** Document the problem.
- **R — Resolve:** Find and record an effective solution.
- **I — Investigate:** Understand the underlying cause.
- **S — Store:** Preserve debugging knowledge.
- **P — Prevent:** Reduce future recurrence.

Every problem leaves behind knowledge worth preserving. These principles express the product philosophy rather than a forced step-by-step sequence.

## Problem Statement

Developers frequently encounter recurring environment failures, configuration mistakes, database timeouts, and subtle integration bugs. Valuable debugging context—what failed, exact error output, dead ends ruled out, root cause, and the fix—usually ends up scattered across terminal scrollback, temporary notes, browser tabs, and chat threads. When the same error returns weeks later, the investigation often starts from zero.

## Proposed Solution

CRISP centralizes incident tracking, timestamped investigation notes, root cause analysis, resolution history, and prevention notes in a single searchable archive backed by MongoDB. While recording a new incident, CRISP surfaces up to three similar past reports using transparent keyword matching so prior fixes can be reused immediately. An Engineering Insights view summarizes real archive patterns directly from stored MongoDB records.

## Features

- **Incident creation, editing, and deletion:** Create, update, and delete incidents with explicit delete confirmation and server-side validation.
- **Investigation timelines:** Append immutable, server-timestamped notes to an incident's chronological timeline without overwriting prior entries during edits.
- **Severity and status management:** Track severity (`low`, `medium`, `high`, `critical`) and status (`open`, `investigating`, `resolved`), with server-managed `resolvedAt` timestamps.
- **Root cause and resolution documentation:** Require both `rootCause` and `resolution` before marking an incident `resolved`; preserve resolution details if reopened.
- **Search and filtering:** Escaped case-insensitive text search across incident fields combined with `status`, `severity`, and `tag` filters and global archive counts.
- **Similar incident detection:** Debounced, abortable matching (`POST /api/incidents/similar`) showing up to three relevant prior reports and their overlapping keywords while drafting a new incident.
- **Engineering insights:** MongoDB `$facet` aggregation (`GET /api/incidents/insights`) displaying total/active/resolved counts, resolution rate, average elapsed resolution time, severity distribution, and top tags.
- **Markdown export:** Client-side `.md` case-file download including metadata, timeline timestamps, root cause, resolution, prevention notes, and dynamically sized code fences for multiline error output.
- **Prevention notes:** Optional `preventionNotes` (up to 5,000 characters) stored, searchable, displayed under *"Lessons for next time."*, and included in Markdown exports.
- **CRISP philosophy page:** Dedicated `/about` screen presenting the five CRISP principles, linked from the footer.
- **Responsive interface:** Japanese editorial minimalism built with semantic HTML and plain CSS across desktop, tablet (`<= 850px`), and mobile (`<= 600px`, min `320px`) viewports.

This is a focused, single-user MVP with no authentication, intended for local or controlled demonstration use rather than unrestricted public deployment.

## Technology Stack

- **Frontend:** React 18, Vite 6, JavaScript (ESM), React Router 7, native Fetch API, plain CSS.
- **Backend:** Node.js (`>= 20.19.0`), Express 4, `express-validator`, Helmet, CORS, `dotenv`.
- **Database:** MongoDB with Mongoose 9 (supports MongoDB Atlas or local MongoDB via `MONGODB_URI`).
- **Testing & Tooling:** Node's built-in test runner (`node --test`), Supertest, `concurrently`.

## Application Screenshots

![CRISP desktop incident journal archive](docs/screenshots/01-incident-journal.png)
*Desktop incident journal archive with global stats strip, search/filter bar, and ruled record list.*

![CRISP new incident capture form](docs/screenshots/02-create-incident.png)
*New incident editor organized into problem, classification, resolution, and prevention sections.*

![CRISP incident details case file](docs/screenshots/03-incident-details.png)
*Incident case file displaying reference ID, status/severity badges, error block, root cause, and Markdown export action.*

![CRISP investigation timeline](docs/screenshots/04-investigation-timeline.png)
*Chronological investigation timeline with server-generated timestamps and note submission form.*

![CRISP live similar incident suggestions](docs/screenshots/05-similar-incidents.png)
*Debounced similar-incident panel showing a matching prior case and overlapping keywords during incident creation.*

![CRISP engineering insights view](docs/screenshots/06-engineering-insights.png)
*Engineering Insights summarizing counts, resolution rate, average elapsed resolution time, severity bars, and frequent tags.*

![CRISP prevention notes and resolution details](docs/screenshots/07-prevention-notes.png)
*Case-file side column presenting root cause, resolution stamp, and Lessons for next time (prevention notes).*

![CRISP philosophy About page](docs/screenshots/08-about-crisp.png)
*About CRISP page detailing the Capture, Resolve, Investigate, Store, Prevent philosophy and author attribution.*

![CRISP mobile journal layout](docs/screenshots/09-mobile-layout.png)
*Responsive mobile archive layout captured at a 390px viewport width.*

## System Architecture

```mermaid
flowchart LR
  User([Developer]) --> Client[React + Vite Frontend]
  Client -->|JSON over HTTP / Fetch| API[Express REST API]
  API --> Validators[express-validator & Allowlists]
  Validators --> Controllers[Incident & Insights Controllers]
  Controllers --> Utils[Similarity & Insights Utilities]
  Controllers --> Model[Mongoose Incident Model]
  Model --> DB[(MongoDB Atlas / Local MongoDB)]
```

Detailed architectural notes, request flow diagrams, and schema definitions live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project Structure

```text
.
├── .gitignore
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── components/         # Header, Status, Severity, PageIntro, ErrorState, IncidentRow
│   │   ├── pages/              # ArchivePage, IncidentFormPage, IncidentDetailPage, InsightsPage, AboutPage
│   │   ├── services/           # Fetch API client and Markdown export generator
│   │   └── styles/             # Editorial minimalism stylesheet (global.css)
│   └── tests/                  # Client Markdown export unit tests
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── app.js                  # Importable Express application
│   ├── server.js               # Connects to MongoDB before listening
│   ├── config/                 # Mongoose connection helper
│   ├── controllers/            # Route handlers and aggregation logic
│   ├── middleware/             # Validation and centralized error handler
│   ├── models/                 # Incident and embedded timeline Mongoose schema
│   ├── routes/                 # /api/incidents router
│   ├── scripts/                # Optional demo seeding script
│   ├── tests/                  # Supertest API integration and unit tests
│   ├── utils/                  # Deterministic similarity and insights formatting
│   └── validators/             # express-validator rules and field allowlists
└── docs/
    ├── API.md
    ├── ARCHITECTURE.md
    ├── CODE0-EXPERIENCE.md
    ├── CODE0-PRODUCT-FEEDBACK.md
    ├── CODE0-REVIEW.md
    ├── DESIGN.md
    ├── INSIGHTS.md
    ├── KNOWN-LIMITATIONS.md
    ├── TESTING.md
    ├── code0-evidence/
    └── screenshots/
```

## Installation and Setup

**Prerequisites:** Node.js `>= 20.19.0`, npm, and a reachable MongoDB database (MongoDB Atlas or a local MongoDB service).

Run the following in **Windows PowerShell**:

```powershell
git clone https://github.com/BALAJI-RVK/CRISP.git
Set-Location CRISP
npm run install:all
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
notepad server\.env
```

Configure `MONGODB_URI` in `server\.env` with a reachable local MongoDB or MongoDB Atlas connection string. For Atlas, ensure your current IP is allowed in Network Access and URL-encode any reserved characters in the database password. Never commit `.env` files or paste credentials into code or documentation.

### Start Development Servers

```powershell
npm run dev
```

Confirm the API is connected to MongoDB before opening the UI:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Then open `http://localhost:5173`.

### Production Build

```powershell
npm run build
```

### Run Tests

```powershell
# Dependency-free unit tests + skipped DB suite (when TEST_MONGODB_URI is unset)
npm test

# Full suite including MongoDB integration tests (requires a separate test database)
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017/crisp_test"
npm test
```

### Optional Seed Script

Adds up to 5 fictional demo incidents if their titles are absent (existing records are left intact):

```powershell
npm run seed
```

## Environment Variables

`server/.env.example`:

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `PORT` | No | `5000` | HTTP port for the Express server |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/crisp` | MongoDB Atlas or local connection URI |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `NODE_ENV` | No | `development` | Node runtime environment |
| `TEST_MONGODB_URI` | Tests only | `mongodb://127.0.0.1:27017/crisp_test` | Isolated test database URI whose name contains `test` and differs from `MONGODB_URI` |

`client/.env.example`:

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `http://localhost:5000/api` | Base URL for the Express REST API |

## API Overview

All routes use the `/api` prefix. JSON responses return `{ "success": true, "data": ... }` on success and `{ "success": false, "message": "...", "errors": [...] }` on failure.

| Method | Route | Purpose | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Report Express and MongoDB connection readiness | `200`, `503` |
| `GET` | `/api/incidents` | List incidents sorted by `updatedAt` desc; supports `search`, `status`, `severity`, `tag` | `200`, `400`, `503` |
| `GET` | `/api/incidents/stats` | Global `total`, `active`, and `resolved` counts | `200`, `503` |
| `GET` | `/api/incidents/insights` | Aggregated counts, resolution rate, elapsed time, severity, top tags | `200`, `503` |
| `POST` | `/api/incidents/similar` | Return up to 3 keyword-matched prior incidents | `200`, `400`, `503` |
| `GET` | `/api/incidents/:id` | Retrieve a single incident and its timeline | `200`, `400`, `404`, `503` |
| `POST` | `/api/incidents` | Create a new incident with allowlisted fields | `201`, `400`, `413`, `503` |
| `PATCH` | `/api/incidents/:id` | Partially update allowlisted fields without replacing timeline | `200`, `400`, `404`, `413`, `503` |
| `DELETE` | `/api/incidents/:id` | Permanently delete an incident (empty body) | `204`, `400`, `404`, `503` |
| `POST` | `/api/incidents/:id/timeline` | Append a server-timestamped investigation note | `201`, `400`, `404`, `413`, `503` |

Full request/response contracts are documented in [docs/API.md](docs/API.md).

## Similar Incident Detection

CRISP uses **deterministic lexical keyword matching** (not AI or embeddings) in [server/utils/incidentSimilarity.js](server/utils/incidentSimilarity.js):

1. Input text undergoes Unicode `NFKC` normalization, lowercasing, tokenization into alphanumeric words (`length > 1`), deduplication, and stop-word removal (common words plus generic terms like `error`, `issue`, `failed`, `failure`).
2. Each candidate is scored by field overlap:
   - Shared **title** words: **3 points** each
   - Shared **error message** words: **3 points** each
   - Exact normalized **tag** matches: **2 points** each
   - Shared **description** words: **1 point** each
3. Zero-score candidates are excluded. Matches are sorted by highest score, then `resolved` status on ties, then most recent `updatedAt`, and capped at **3** results.

**Illustrative example:**
Drafting an incident with title `"MongoDB timeout"`, error `"ECONNREFUSED"`, and tag `"mongodb"` against an earlier resolved record containing `"MongoDB connection timeout"` (title), `"ECONNREFUSED"` (error), and tag `"mongodb"` shares `mongodb` and `timeout` in title (`2 * 3 = 6`), `econnrefused` in error (`1 * 3 = 3`), and `mongodb` in tags (`1 * 2 = 2`) for a total score of **11**, surfacing the prior record with matching terms `mongodb, timeout, econnrefused`.

**Limitations:** Cannot recognize synonyms, semantic similarity, or shared root causes when wording differs, and currently scores candidate summaries in server memory.

## Engineering Insights

`GET /api/incidents/insights` runs a MongoDB `$facet` aggregation pipeline in [server/controllers/incidentController.js](server/controllers/incidentController.js) formatted by [server/utils/incidentInsights.js](server/utils/incidentInsights.js):

- **Counts:** `total`, `active` (`open` + `investigating`), and `resolved` documents.
- **Resolution rate:** `Math.round((resolved / total) * 1000) / 10` (`0` when `total === 0`).
- **Average elapsed resolution time:** Average of `resolvedAt - createdAt` (ms) across resolved incidents with valid non-negative date timestamps (`null` if none qualify). Measures calendar elapsed time rather than active hands-on debugging time.
- **Severity distribution:** Counts across all four severity levels (`low`, `medium`, `high`, `critical`), defaulting missing levels to `0`.
- **Technology tag frequency:** Top 8 tags sorted by count descending, then alphabetically.

See [docs/INSIGHTS.md](docs/INSIGHTS.md) for full details.

## Testing and Validation

- **Automated tests (`npm test` with `TEST_MONGODB_URI` pointing to an isolated `crisp_test` database on 2026-12-14):**
  - Server suite: **18 passed, 0 failed, 0 skipped** (12 Supertest + MongoDB integration tests in [server/tests/incidents.test.js](server/tests/incidents.test.js), 2 insights formatting unit tests in [server/tests/insights.test.js](server/tests/insights.test.js), and 4 similarity matching unit tests in [server/tests/similarity.test.js](server/tests/similarity.test.js)).
  - Client suite: **2 passed, 0 failed** (Markdown export and dynamic fence unit tests in [client/tests/incidentExport.test.js](client/tests/incidentExport.test.js)).
  - Without `TEST_MONGODB_URI`, the 12 database integration tests are explicitly skipped while the 8 dependency-free tests still run.
- **Production build (`npm run build` on 2026-12-14):** **Passed** (`vite build`, 48 modules transformed).
- **Live startup and endpoint verification:** Confirmed `npm run dev` connects to MongoDB Atlas, `GET /api/health` returns `200`, `GET /api/incidents/insights` and `POST /api/incidents/similar` respond cleanly, and screenshots were captured from the live running client.
- **Manual interactive browser QA** (interactive editing/deletion flows and browser `.md` file download dialog) remains for final human verification; see [docs/TESTING.md](docs/TESTING.md).

## AI Development Experience (Code0)

### Code0 Integration and Developer Experience

During the Frigga Cloud Labs assessment, **Code0 (CodeZero)** was installed inside Visual Studio Code on the CRISP workspace in `asks first` approval mode. Specific tasks carried out in Code0:

1. **Workspace and workflow exploration (Completed):** Connected Code0 to the CRISP repository and explored the Chat, Git Tree, Functions, Tasks, and Graph panels ([evidence](docs/code0-evidence/01-code0-workspace.png)).
2. **Testing agent configuration (Completed):** Configured the specialized `Test Writer` agent for CRISP's Node/Supertest and Markdown export test suites.
3. **Custom `crispo` review agent creation (Completed):** Created a custom technical review agent (`crispo`) with project-specific context, review responsibilities, and delegation settings.
4. **Architecture, validation, and security review (Attempted / Blocked):** Prepared structured review prompts covering Express/React separation, field allowlists, regex escaping, and `resolvedAt` rules; execution was blocked by a local GitHub Copilot CLI installation/`PATH` error.
5. **Similarity, insights, and testing review (Attempted / Blocked):** Prepared review tasks covering `incidentSimilarity.js`, MongoDB `$facet` insights, and `incidents.test.js`; blocked by the same unresolved Copilot CLI prerequisite. All 20 automated tests and the Vite build were verified directly via `npm test` and `npm run build`.

Full first-hand report, onboarding product feedback, and Marketplace review draft:
- [Code0 Developer Experience Report & Activity Log](docs/CODE0-EXPERIENCE.md)
- [Code0 Product Feedback & Onboarding Proposal](docs/CODE0-PRODUCT-FEEDBACK.md)
- [Code0 Marketplace Review Draft](docs/CODE0-REVIEW.md)

## Known Limitations

- Single-user and unauthenticated; intended for local or controlled demonstration use rather than public internet exposure.
- Requires a reachable MongoDB database (`MONGODB_URI`); no localStorage or static mock fallback.
- Deterministic keyword similarity cannot understand synonyms or semantic context and loads candidate summaries into server memory.
- Average resolution time reflects calendar elapsed time (`resolvedAt - createdAt`), not active debugging effort.
- Code0 technical review prompts were blocked at runtime by an unresolved local Copilot CLI prerequisite (setup and agent configuration are documented in `docs/CODE0-EXPERIENCE.md`).

See [docs/KNOWN-LIMITATIONS.md](docs/KNOWN-LIMITATIONS.md) for the complete list.

## Future Scope

- User authentication and per-user data isolation before any multi-user or public deployment.
- Database-side text indexing and pagination for larger archives.
- Optional semantic or vector-assisted similarity search alongside keyword matching.
- Automated end-to-end browser tests (Playwright) in CI.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Insights and Similarity Methods](docs/INSIGHTS.md)
- [Design System](docs/DESIGN.md)
- [Testing](docs/TESTING.md)
- [Known Limitations](docs/KNOWN-LIMITATIONS.md)
- [Code0 Experience Report](docs/CODE0-EXPERIENCE.md)
- [Code0 Product Feedback](docs/CODE0-PRODUCT-FEEDBACK.md)
- [Code0 Marketplace Review Draft](docs/CODE0-REVIEW.md)

## Author

**Ryali Vithala Kameswara Balaji**
GitHub: https://github.com/BALAJI-RVK
