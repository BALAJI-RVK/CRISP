# Testing CRISP

## Automated tests

The server and client use Node's built-in test runner. Server API integration cases use Supertest and require `TEST_MONGODB_URI` to point to a separate disposable database. Pure similarity and insight formatting tests, plus Markdown export tests, run without MongoDB.

If `TEST_MONGODB_URI` is unset, the API integration suite is skipped. When set, the suite rejects a URI equal to `MONGODB_URI`, requires the database name to contain `test`, and clears only the test collection before each case and after the suite. Never use production or valuable local data.

Example local configuration (replace the database name if needed):

```powershell
$env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/crisp_test'
npm test
```

The integration suite covers health, validation, create/list/search/filter/detail/update/delete, statistics, timeline preservation, resolution transitions, invalid IDs, similar incident matches and limits, insights aggregation, and prevention-note validation and persistence. Dependency-free tests cover keyword matching and limits, empty insights formatting, and Markdown content and code-fence handling.

## Executed results

Executed 2026-12-14: root `npm test` completed successfully. Server utility tests: 6 passed, 0 failed; database-backed API suite skipped because `TEST_MONGODB_URI` was not configured. Client Markdown tests: 2 passed, 0 failed. No database-backed API assertions ran.

Executed 2026-12-14: root `npm run build` completed successfully with Vite 6.4.6.

## Manual acceptance checklist

- [ ] Start MongoDB and the API; confirm `GET /api/health` reports availability.
- [ ] Start the client and confirm the archive loads real API data and global counts.
- [ ] Create an incident with required fields; verify it appears in the archive and detail view.
- [ ] Try whitespace-only required fields and confirm validation is shown without losing entered values.
- [ ] Search incidents and combine status, severity, and tag filters; clear filters and confirm the full archive returns.
- [ ] Add an investigation note; verify it appears with the server timestamp and remains after editing other fields.
- [ ] Resolve an incident with root cause and resolution; verify the timestamp is set, preserved on edit, and cleared when reopened.
- [ ] Attempt to resolve without both required resolution fields and confirm the API rejects it.
- [ ] Delete an incident, accept the confirmation, and verify it disappears only after a successful response.
- [ ] Enter related text on the new incident form; verify up to three relevant previous cases appear with matching terms and working links.
- [ ] Open Insights and confirm its counts, severity bars, common tags, and elapsed resolution time reflect database records.
- [ ] Add prevention notes, save, edit, search for them, and confirm they appear in details and Markdown export.
- [ ] Export Markdown with multiline error output containing backticks; verify the file remains readable and its filename is safe.
- [ ] Visit About CRISP and verify the philosophy, author credit, Journal/Insights navigation, wordmark link, and footer link.
- [ ] Inspect archive, editor, Insights, About, and details at desktop and narrow mobile widths; verify keyboard focus and no horizontal overflow.

## Known unverified scenarios

Database-backed similar-incident, insights, and prevention persistence behavior remains unverified until a dedicated test database is configured. CORS behavior in a browser, responsive layouts, browser download behavior, and the full CRUD flow require manual checks. A running MongoDB service and a dedicated test database are required for the integration suite.
