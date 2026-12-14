# Testing CRISP

## Testing strategy and automated tests

CRISP uses Node's built-in test runner (`node --test`) across both `server/` and `client/`, plus Supertest for HTTP API integration testing against Express (`server/app.js`).

- **Dependency-free unit tests (always run):**
  - `server/tests/similarity.test.js` (4 tests): keyword normalization, stop-word filtering, zero-score exclusion, resolved tie-breaking, and 3-result cap.
  - `server/tests/insights.test.js` (2 tests): resolution rate, average elapsed time formatting, severity distribution, top tags, and empty-dataset/missing-timestamp handling.
  - `client/tests/incidentExport.test.js` (2 tests): Markdown export sections, timestamps, prevention notes, and dynamic backtick fence sizing when error output contains triple backticks.
- **Database-backed API integration suite (`server/tests/incidents.test.js`, 12 tests):**
  - Uses Supertest against `app.js` and Mongoose connected to `TEST_MONGODB_URI`.
  - Covers `/api/health`, incident creation defaults and tag normalization, required/whitespace validation, invalid enums/tags/protected fields, list/search/filter/regex-escaping, global `/stats`, `POST /api/incidents/similar`, `GET /api/incidents/insights`, `preventionNotes` persistence and validation, timeline preservation and resolution timestamp transitions, malformed/missing IDs, and deletion (`204`).

## Isolated test database requirements

If `TEST_MONGODB_URI` is unset, the 12 database integration tests are skipped while the 8 dependency-free tests run. When `TEST_MONGODB_URI` is set:

1. It **must differ** from `MONGODB_URI`.
2. Its database name **must contain `test`** (for example `crisp_test`).
3. `beforeEach` and `after` hooks call `Incident.deleteMany({})` **only** against that isolated test database.

Never point `TEST_MONGODB_URI` at your development or application database.

```powershell
$env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/crisp_test'
npm test
```

## Executed test and build results

- **Full test suite (`npm test` with `TEST_MONGODB_URI` pointing to isolated `crisp_test` on 2026-12-14):**
  - Server (`server/tests/*.test.js`): **18 passed, 0 failed, 0 skipped** (12 API integration tests + 6 unit tests).
  - Client (`client/tests/incidentExport.test.js`): **2 passed, 0 failed**.
- **Production build (`npm run build` on 2026-12-14):**
  - **Passed** (`vite build` 6.4.6, 48 modules transformed into `client/dist/`).
- **Live startup and endpoint check (2026-12-14):**
  - `npm run dev` started both Express (`port 5000`) and Vite (`port 5173`) cleanly; `GET /api/health` returned `200`, `GET /api/incidents/insights` and `POST /api/incidents/similar` responded with valid JSON, and headless Chrome screenshots were captured from all pages against a temporary demo database (`crisp_demo_screenshots`, subsequently dropped).

## Manual acceptance checklist

- [x] Start MongoDB and the API; confirm `GET /api/health` reports availability.
- [x] Start the client and confirm the archive loads real API data and global counts.
- [ ] Interactively create, edit, reopen, and delete an incident in a desktop browser; confirm delete confirmation cancels cleanly and deletes only when confirmed.
- [ ] Try whitespace-only required fields and prevention notes > 5,000 characters in the browser form; verify inline error feedback preserves form values.
- [ ] Search incidents and combine status, severity, and tag filters interactively; clear filters and confirm the full archive returns.
- [ ] Append an investigation note in the browser detail view; verify it persists after editing other fields.
- [ ] Attempt to resolve without both `rootCause` and `resolution` in the UI and confirm validation feedback.
- [x] Verify live similar-incident suggestions render on the create form when matching terms are typed (`05-similar-incidents.png`).
- [x] Verify Insights renders counts, elapsed time, severity bars, and frequent tags (`06-engineering-insights.png`).
- [ ] Click **Export Markdown** in a browser with multiline backtick error text and inspect the downloaded `.md` file.
- [x] Verify desktop (`1440px`) and mobile (`390px`) layouts across captured screenshots (`docs/screenshots/`).

## Known unverified scenarios

Interactive browser form submissions (create/edit/reopen/delete confirmation flows), browser `.md` file download handling, and interactive keyboard navigation across every control remain for manual user verification in a live browser session.
