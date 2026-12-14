# Similar incidents and Engineering Insights

## Similar incident detection

While a new incident is entered on the create screen, the client waits 350 ms after the latest edit, then posts `title`, `errorMessage`, `description`, and `tags` to `POST /api/incidents/similar`. An `AbortController` cancels in-flight requests whenever form fields change so stale suggestions never overwrite newer input.

### Deterministic scoring algorithm

Implemented in `server/utils/incidentSimilarity.js`:

1. Apply Unicode `NFKC` normalization and lowercase each field.
2. Extract unique alphanumeric tokens (`/[\p{L}\p{N}]+/gu`) with length > 1, removing common English stop words and generic incident terms (`again`, `error`, `issue`, `failed`, `failure`).
3. Score overlapping distinct tokens per matching field:
   - **Title:** `3` points per shared keyword
   - **Error message:** `3` points per shared keyword
   - **Tags:** `2` points per exact normalized tag match
   - **Description:** `1` point per shared keyword
   - Formula: `score = titleMatches * 3 + errorMatches * 3 + tagMatches * 2 + descriptionMatches * 1`
4. Exclude candidates with `score === 0`.
5. Sort matches by:
   1. `score` descending
   2. `status === 'resolved'` preferred on equal scores
   3. `updatedAt` descending
6. Cap results at **3** items, returning `_id`, `title`, `status`, `severity`, and `matchingKeywords`.

### Algorithm limitations

- Lexical token overlap only: it cannot recognize synonyms (e.g., `timeout` vs `timed out` or `auth` vs `login`), semantic meaning, or shared root causes phrased differently.
- No confidence percentages are computed or displayed.
- `findSimilar` currently reads candidate incident summaries (`title`, `description`, `errorMessage`, `tags`, `status`, `severity`, `updatedAt`) into application memory, which works well for a personal archive but would need database-side indexing/prefiltering for large datasets.

---

## Engineering Insights calculations

`GET /api/incidents/insights` runs a MongoDB `$facet` aggregation pipeline in `server/controllers/incidentController.js`, formatted by `server/utils/incidentInsights.js`:

- **Total (`total`):** Total incident document count.
- **Active (`active`):** Count of incidents where `status` is `open` or `investigating`.
- **Resolved (`resolved`):** Count of incidents where `status` is `resolved`.
- **Resolution rate (`resolutionRate`):** `total === 0 ? 0 : Math.round((resolved / total) * 1000) / 10` (percentage rounded to 1 decimal place).
- **Average elapsed resolution time (`averageElapsedResolutionMs`):** Average of `resolvedAt - createdAt` (milliseconds) across `resolved` documents where both `createdAt` and `resolvedAt` are BSON `date` values and `resolvedAt >= createdAt`. Also returns `resolvedWithTimestamps`. Returns `null` when no record qualifies.
- **Severity distribution (`severityDistribution`):** Counts across `['low', 'medium', 'high', 'critical']`; missing severities default to `0`.
- **Technology tag frequency (`topTags`):** Unwinds `tags`, groups by tag, sorts by `count` descending then tag name ascending, and limits to the top **8** tags.

### Empty dataset and timestamp rules

- Empty database returns `{ total: 0, active: 0, resolved: 0, resolutionRate: 0, averageElapsedResolutionMs: null, resolvedWithTimestamps: 0, severityDistribution: [...all 0], topTags: [] }`.
- Elapsed resolution time measures calendar duration from creation to resolution, not hands-on debugging time, and must not be treated as a developer productivity metric.

---

## Relevant implementation files

- `server/utils/incidentSimilarity.js` — keyword extraction, scoring, tie-breaking, and limit logic
- `server/utils/incidentInsights.js` — `$facet` response shaping and empty-state defaults
- `server/controllers/incidentController.js` — `findSimilar` and `getInsights` handlers
- `server/validators/incidentValidator.js` — `similarIncidentValidator` request checks
- `client/src/pages/IncidentFormPage.jsx` — debounced similar-incident lookup and UI panel
- `client/src/pages/InsightsPage.jsx` — Engineering Insights rendering and CSS bar widths
- `client/src/services/incidentExport.js` — Markdown export with dynamic code fencing
