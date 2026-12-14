# Testing CRISP

## Automated tests

The server uses Node's built-in test runner and Supertest. Configure `TEST_MONGODB_URI` to a dedicated test database before running tests. If `TEST_MONGODB_URI` is unset, the integration suite is explicitly skipped. When set, the suite rejects a URI equal to `MONGODB_URI` and requires the database name to contain `test`; it clears only that isolated test collection before and after the suite. Never use production or valuable local data.

Example local configuration (replace the database name if needed):

```powershell
$env:TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/crisp_test'
npm test
```

The suite is intended to cover health checks; validation and protected fields; incident create, list, search, filter, detail, update, and delete; statistics; timeline append and preservation; resolution transitions; invalid IDs; and missing records.

## Executed results

Executed 2026-12-14: `npm test` completed successfully with the single integration suite skipped because `TEST_MONGODB_URI` was not configured (0 passed, 0 failed, 1 skipped). No database-backed assertions ran.

Executed 2026-12-14: `npm run build` from `client/` completed successfully with Vite 6.4.6.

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
- [ ] Inspect the archive, editor, and detail screens at desktop and narrow mobile widths; verify keyboard focus and no horizontal overflow.

## Known unverified scenarios

Until the commands above are executed, database integration, CORS behavior in a browser, mobile layout, and the complete CRUD flow remain unverified. A running MongoDB service and a dedicated test database are required for the integration suite.
