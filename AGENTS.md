# CRISP contributor guide

## Purpose

CRISP (Capture, Resolve, Investigate, Store, Prevent) is a focused, single-user developer incident journal. The product tagline is “Fix it once. Know it forever.” Keep the implementation understandable enough for its author to explain in an internship interview.

## Architecture

- `client/` is a React + Vite JavaScript application. Use React Router, native Fetch, local React state, and plain CSS.
- `server/` is an Express and Mongoose API. Keep `app.js` importable by tests and start the listener from `server.js` only after MongoDB connects.
- `docs/` contains architecture, testing, and Code0 experience records. Keep claims in sync with implemented behavior and executed commands.

## Conventions

- Use descriptive names, small functions, and clear responsibilities. Prefer direct code over extra layers or unnecessary dependencies.
- Validate request fields and explicitly allowlist updates. Never pass raw request objects to MongoDB filters or updates.
- Return consistent JSON error envelopes; keep stack traces and credentials out of client responses.
- Preserve the incident timeline when editing an incident. Append notes through the dedicated timeline endpoint.
- Keep `.env` files and secrets out of Git; retain `.env.example` with placeholders.

## Business rules

- Required title and description must contain non-whitespace text.
- Severity values are `low`, `medium`, `high`, and `critical`; status values are `open`, `investigating`, and `resolved`.
- Normalize and deduplicate at most 10 tags, each no longer than 30 characters.
- Resolved incidents need both root cause and resolution. The server manages `resolvedAt`; preserve it for unrelated edits and clear it on reopening.
- Validate MongoDB IDs and resulting state on partial updates. Escape search input before using regular expressions.

## Design system

Use the Japanese editorial minimalism direction in the request: warm paper `#F5F2E9`, charcoal `#252521`, vermilion `#BC392E`, matcha resolved `#8E9D91`, ochre investigating `#D5B16D`, thin borders, generous purposeful whitespace, and rectangular controls. Use semantic HTML and plain CSS. Status must remain readable as text. Do not add gradients, stock imagery, fake charts, decorative emojis, excessive rounding, or nonfunctional controls.

## Testing and commands

Use Node's built-in test runner and Supertest for API integration tests. Integration tests require a separate, explicitly configured `TEST_MONGODB_URI`; never run destructive cleanup against an unverified database. Follow the exact commands in the root README and `docs/TESTING.md` as package scripts are finalized.

## Scope and truthful reporting

Do not add authentication, AI chat, notifications, collaboration, external integrations, or complex analytics. Do not claim tests, builds, screenshots, Code0 sessions, or deployment checks succeeded unless they were actually performed. Mark pending work clearly and record blockers accurately.
