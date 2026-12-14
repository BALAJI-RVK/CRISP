# Known limitations

These are current product boundaries, not claims that the app is production-ready.

- **Single-user and unauthenticated:** there are no accounts or access controls. Run locally or behind controlled access; do not expose it as an unrestricted public service.
- **MongoDB required:** the API waits for a working `MONGODB_URI` before listening. There is no localStorage, mock API, or static-data fallback. The checked-in example URI only works if a local MongoDB service is running.
- **Keyword similarity:** matching uses normalized token overlap and fixed field weights. It cannot infer synonyms, semantics, or whether two incidents share a root cause. Candidate incident summaries are currently read into server memory, which is suitable for a personal archive but not a very large collection.
- **Elapsed time is not work time:** Insights computes time from `createdAt` to `resolvedAt`; it does not measure active debugging effort or pauses.
- **Integration verification needs a test database:** API integration cases have not run without an isolated `TEST_MONGODB_URI`. Unit tests and the client build are recorded in `docs/TESTING.md`.
- **Visual verification pending:** genuine desktop/mobile screenshots and browser checks remain manual tasks. `docs/screenshots/README.md` lists filenames and pages to capture.
- **Code0 record pending:** `docs/CODE0-EXPERIENCE.md` contains the required activity template. It must be completed with genuine extension sessions and evidence by the developer.
- **No deployment configuration:** there is no production hosting, TLS, authentication, backups, monitoring, or rate-limiting setup.

Possible future work, if the assessment scope allows it, includes pagination or a database-side prefilter for larger archives, authenticated access before any public deployment, and a backup plan for the database.
