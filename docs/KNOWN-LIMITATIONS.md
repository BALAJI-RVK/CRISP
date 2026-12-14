# Known limitations

These are current product boundaries and architectural trade-offs for CRISP as an internship assessment MVP.

- **Single-user and unauthenticated:** There are no user accounts, sessions, or access controls. Run locally or behind controlled access; do not expose it as an unrestricted public service.
- **MongoDB required:** The API waits for a reachable `MONGODB_URI` before listening on port `5000`. There is no localStorage, mock API, or static-data fallback.
- **Lexical keyword similarity:** Matching uses normalized token overlap and fixed field weights (`title` 3, `errorMessage` 3, `tags` 2, `description` 1). It cannot infer synonyms, semantics, or shared root causes phrased differently. Candidate summaries are read into server memory, which fits a personal journal rather than large multi-thousand-record collections.
- **Elapsed time is not active debugging time:** Engineering Insights calculates `resolvedAt - createdAt`, measuring calendar duration rather than hands-on investigation hours.
- **Manual interactive browser QA:** Automated API integration tests, client unit tests, production build, and headless screenshot rendering are verified; interactive browser CRUD/download flows remain manual checks in `docs/TESTING.md`.
- **Code0 execution blocked:** Code0 (`Test Writer` and custom `crispo` agent) was configured in VS Code, but attempted technical reviews were blocked by a missing GitHub Copilot CLI / `PATH` prerequisite. See `docs/CODE0-EXPERIENCE.md` and `docs/CODE0-PRODUCT-FEEDBACK.md`.
- **No production deployment configuration:** There is no hosting manifest, TLS termination, authentication layer, automated database backup, or rate-limiting setup included.

## Possible future improvements

- Add authentication and per-user data ownership before any public deployment.
- Add pagination and MongoDB text indexes or database-side prefiltering for large archives.
- Explore optional semantic embeddings alongside transparent keyword matching.
- Add automated browser end-to-end tests (such as Playwright) in CI.
