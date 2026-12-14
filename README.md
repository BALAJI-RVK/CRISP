# crisp.

**Fix it once. Know it forever.**

CRISP (Capture, Resolve, Investigate, Store, Prevent) is a personal developer incident journal. It gives recurring software errors a searchable home with the investigation, root cause and resolution kept together.

**Author:** Ryali Vithala Kameswara Balaji

## Features

- Create, edit, view and delete incidents with confirmation.
- Record descriptions, error output, severity, status and normalized tags.
- Keep timestamped investigation notes in a chronological timeline.
- Document root causes and resolutions; the server manages resolution timestamps.
- Search across incident text and filter by status, severity and tag.
- See global counts for recorded, active and resolved incidents.
- Responsive archive, editor and case file views with loading, empty and error states.

This is a focused single-user MVP. It has no authentication and is intended for local or controlled demonstration use, not unrestricted public deployment.

## Technology

- Client: React, Vite, JavaScript, React Router, native Fetch and plain CSS.
- Server: Node.js, Express, Express Validator, Helmet, CORS and dotenv.
- Database: MongoDB with Mongoose; local MongoDB or Atlas via `MONGODB_URI`.
- Tests: Node's built-in test runner and Supertest.

## Architecture

The React client calls the JSON API. Express validates and allowlists requests, controllers apply the incident rules, and Mongoose persists incidents in the `incidents` collection. Investigation notes are embedded in each incident so a case file can be read and updated as one document.

```mermaid
flowchart LR
  Browser[React + Vite client] -->|JSON over HTTP| API[Express API]
  API --> Validate[Validators and business rules]
  Validate --> Model[Mongoose Incident model]
  Model --> DB[(MongoDB incidents collection)]
  Tests[Node test runner + Supertest] --> API
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Prerequisites

- Node.js 20.19 or newer and npm.
- MongoDB running locally, or a MongoDB Atlas connection string.
- For integration tests, a separate disposable MongoDB database whose name contains `test`.

## Install and run (Windows PowerShell)

From the repository folder:

```powershell
npm run install:all
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Set `MONGODB_URI` in `server/.env` before starting the app. The example file points to local MongoDB at `127.0.0.1:27017`; that service must be running, or replace the value with your Atlas connection URI. The API waits for MongoDB before it listens on port 5000. For Atlas, allow your current client IP in Network Access and URL encode reserved characters in the database password. Then start the app:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The server defaults to `http://localhost:5000`.

Build the client:

```powershell
npm run build
```

Optional fictional demo incidents (the script does not clear existing records):

```powershell
npm run seed
```

### Environment

`server/.env.example`:

- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/crisp`
- `CLIENT_ORIGIN=http://localhost:5173` (comma separated origins are supported)
- `NODE_ENV=development`

`client/.env.example`:

- `VITE_API_URL=http://localhost:5000/api`

Never commit `.env` files or credentials. CORS limits browser origins; it is not authentication.

## API summary

All routes use the `/api` prefix and return `{ success, data }` on success or `{ success: false, message, errors }` on error.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Database readiness |
| GET | `/api/incidents` | List; supports `search`, `status`, `severity`, `tag` |
| GET | `/api/incidents/stats` | Global total, active and resolved counts |
| GET | `/api/incidents/:id` | Read one incident |
| POST | `/api/incidents` | Create incident |
| PATCH | `/api/incidents/:id` | Allowlisted partial update |
| DELETE | `/api/incidents/:id` | Delete incident (204 empty body) |
| POST | `/api/incidents/:id/timeline` | Append investigation note |

## Tests

Set `TEST_MONGODB_URI` to a separate disposable test database (name must contain `test`) before running:

```powershell
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017/crisp_test"
npm test
```

The test suite refuses to use the application database URI. If no test URI is configured, integration tests are skipped; see [docs/TESTING.md](docs/TESTING.md) for accurate results and manual checks.

## Screenshots

No screenshots are included yet. Capture genuine desktop and mobile screenshots after running the application with MongoDB configured.

## Known limitations

- Single-user and unauthenticated; run locally or behind controlled access.
- MongoDB must be configured and reachable; there is no localStorage or static-data fallback.
- Integration tests need a dedicated MongoDB test database.
- The Code0 experience log remains pending until the developer uses the required VS Code extension. See [docs/CODE0-EXPERIENCE.md](docs/CODE0-EXPERIENCE.md).

## AI development experience

Development assistance was used to scaffold and implement the application. The author should review, understand and independently verify the code. Code0 usage is documented separately and remains pending; no Code0 session is claimed here.

## Author

Ryali Vithala Kameswara Balaji
