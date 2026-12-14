# Similar incidents and Engineering Insights

## Similar incident detection

While a new report is being entered, the client waits 350 ms after the latest edit, then sends title, error message, description, and tags to `POST /api/incidents/similar`. It aborts older requests when the form changes, so stale suggestions are not displayed.

The deterministic scoring implementation is in `server/utils/incidentSimilarity.js`:

1. Apply Unicode NFKC normalization and lowercase the input.
2. Extract unique letter/number tokens and remove common words and generic terms such as “error”, “issue”, and “failure”.
3. Compare corresponding report fields and score shared distinct terms:
   - Title: 3 points per shared keyword.
   - Error message: 3 points per shared keyword.
   - Exact normalized tag: 2 points.
   - Description: 1 point per shared keyword.
4. Exclude zero-score reports; sort by score, then resolved status, then most recently updated; return no more than three.

Each result includes its incident ID, title, status, severity, and matching keywords. The client links directly to that earlier case file. No confidence percentages are generated.

This approach is explainable and small enough for a personal archive, but it is lexical overlap rather than semantic understanding. It cannot infer synonyms, context, root cause, or whether two different errors share a fix. It currently reads candidate incident summaries into application memory; a much larger archive would benefit from a database-side candidate prefilter or a search index.

## Engineering Insights calculations

`GET /api/incidents/insights` uses a MongoDB `$facet` aggregation in `server/controllers/incidentController.js` to calculate summary counts, severity counts, common tags, and resolution durations from stored incidents.

- **Total:** all incident documents.
- **Active:** documents whose status is open or investigating.
- **Resolved:** documents whose status is resolved.
- **Resolution rate:** `resolved / total * 100`, rounded to one decimal place. It is zero when total is zero.
- **Average elapsed resolution time:** average of `resolvedAt - createdAt` in milliseconds for resolved records with date-typed timestamps and non-negative duration. The response includes the number of records with usable timestamps. When none qualify, the average is `null`.
- **Severity distribution:** count per supported severity; missing categories are returned as zero.
- **Frequent technology tags:** occurrences per tag, ordered by count and tag name, capped at eight.

Elapsed resolution time measures calendar time between creating and resolving a report. It is not active debugging time, does not account for pauses, and should not be used as an engineer performance measure. Missing or invalid resolution dates are excluded instead of being fabricated. Empty datasets return zeros, an empty tag list, and no average duration.

The UI displays the returned values with editorial typography, thin separators, and CSS horizontal bars. No charting library or hardcoded statistic is used.

## Prevention notes and Markdown export

Prevention notes are optional and stored on the incident as a trimmed string with a 5,000-character limit. They are included in search and in Markdown exports.

The detail page builds the export with the native Blob API. Error output is fenced with a backtick run longer than any run inside the error text, preserving multiline stack traces and embedded Markdown fences. The filename is normalized to safe lowercase ASCII with a short incident identifier.
