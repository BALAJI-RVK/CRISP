# Code0: A Developer's Perspective
## From Installation to Engineering Workflow — A First-Hand Experience

*The first successful interaction should be the easiest part of an AI development tool.*

As a computer science student and developer completing the MERN full-stack internship assessment for **Frigga Cloud Labs**, I built **CRISP** (`C:\Users\rvkba\Desktop\Crisp`) and explored **Code0** (also shown in the extension UI as **CodeZero**) to evaluate how it fits into an actual engineering workflow. By the time I configured Code0 for technical review, CRISP's frontend, backend, database layer, tests, and documentation were complete and functional. What follows is an honest first-hand account of what worked, where onboarding broke down, and how the developer experience could become significantly smoother.

---

## My Actual Experience

During the assessment, I installed and opened Code0 inside Visual Studio Code on the CRISP MERN workspace and explored its interface and agent configuration features:

- Installed and opened Code0 inside Visual Studio Code (`C:\Users\rvkba\Desktop\Crisp`).
- Explored the top-level CodeZero workspace sections: **Chat**, **Git Tree**, **Functions**, **Tasks**, and **Graph**.
- Explored the configurable agent system, delegation controls, and automation settings.
- Configured a specialized testing agent (`Test Writer`) for CRISP (`docs/code0-evidence/01-code0-workspace.png` shows the CodeZero panel on the `Crisp` workspace with `Agent: Test Writer`, `asks first` approval mode, and the `Checking that CodeZero's tools are connected...` status bar).
- Created a custom technical review agent named **`crispo`**, defining its responsibilities, CRISP-specific context, and delegation instructions.
- Prepared a structured multi-part review covering CRISP's architecture, input validation and security, similarity and insights logic, testing coverage, and documentation.
- Attempted to initiate the technical review in chat.

At that point, provider configuration difficulties interrupted the intended workflow. Submitting the review surfaced the following dependency error:

> `"GitHub Copilot CLI is not installed, or it is not on this machine's PATH. CodeZero uses the official Copilot SDK with the Copilot CLI already installed and signed in on this machine. Install Copilot CLI, sign in, and confirm copilot --version works in a terminal before retrying."`

Because the Copilot CLI prerequisite was not satisfied on this workstation, the intended technical review prompts could not execute through that provider. I hit repeated setup friction while trying to get a working agent execution loop running, and I did not fabricate or force any review outputs. Consequently, no Code0-generated code review, automated test edits, or repository graph outputs are claimed in this repository.

---

## What I Appreciated About Code0

Even though execution was blocked at the provider layer, exploring Code0's interface highlighted several strong design ideas for real engineering teams:

- **Specialized agent configuration:** Software engineering is not a single monolithic task. Architecture review, security auditing, test writing, debugging, and documentation require distinct perspectives. Letting developers define agents like `Test Writer` and `crispo` directly reflects how real teams divide responsibilities.
- **Project-specific context and delegation controls:** Being able to attach project context and control how agents delegate or stay scoped to specific workflows is a sensible foundation for maintainable multi-file repositories.
- **Automation settings and human approval (`asks first`):** Keeping a visible approval gate before an agent edits repository files builds trust, especially on an assessment or production branch.
- **VS Code integration & workflow separation:** Grouping **Chat**, **Git Tree**, **Functions**, **Tasks**, and **Graph** inside one sidebar panel avoids jumping across disconnected windows.

*Scope distinction:* I directly observed and configured the extension UI, workspace selection, `asks first` approval mode, `Test Writer` selection, custom `crispo` agent setup, and automation settings. I did **not** successfully execute Code0's repository graph analysis, parallel task execution, automated test generation, or code editing workflows, and I make no claim about their runtime performance.

---

## Friction in the Developer Journey

Looking back at the onboarding path step by step:

1. **Installation:** Installing the extension in VS Code was straightforward.
2. **Workspace selection:** Opening `Crisp` inside CodeZero cleanly recognized the repository.
3. **Agent configuration:** Setting up `Test Writer` and `crispo` was intuitive and engaging.
4. **Provider selection:** Choosing a provider inside the chat bar looked ready on the surface.
5. **First prompt submission:** Submitting the structured review prompt was when the blocker finally appeared.
6. **Provider dependency failure:** The Copilot CLI missing/PATH error halted the session after setup work had already been invested.
7. **Troubleshooting and recovery:** Resolving the issue required leaving the chat flow to diagnose external CLI binaries, PATH variables, and sign-in state.

The hardest part of my experience was **not** deciding what to ask the AI to review—it was getting a working execution environment before the first prompt. Using external CLI providers is an understandable architectural choice because it preserves local authentication and existing subscriptions, but missing prerequisites should be surfaced **before** a developer spends time crafting custom agents and detailed prompts.

In particular, the interface should clearly distinguish four separate states:
- **Extension installed:** Code0 itself loads in VS Code.
- **Agent configured:** Custom rules and roles (like `crispo`) are saved.
- **Provider authenticated:** A CLI binary or API provider (such as Copilot CLI, Claude Code, Codex, or OpenRouter) is installed and signed in.
- **Workflow operational:** The workspace is indexed, tools are connected, and a prompt can actually execute.

---

## Proposed Improvements

### 1. Code0 ReadyCheck — Preflight Diagnostics for AI Development

A lightweight preflight readiness panel that runs before an agent task starts, checking:
- VS Code version compatibility
- Active workspace detection
- Git repository availability
- Provider CLI installation & version compatibility
- Executable availability on `PATH`
- Safe provider authentication status & connectivity
- Repository indexing status
- Agent configuration & required file permissions

Each item should display a clear status badge (**Ready**, **Action required**, **Unavailable**, **Checking**, or **Unknown**) so missing prerequisites are caught before prompt submission. On Windows, **ReadyCheck** could surface non-destructive, copyable diagnostic steps—for example, the CLI installation command, `copilot --version` check, sign-in command, `where.exe copilot` PATH check, and a **Rescan Providers** button—without silently installing software or modifying accounts without explicit user consent. This alone would sharply cut the time between installing Code0 and getting a first successful response.

### 2. Provider Health Monitor

Code0 already documents provider detection and troubleshooting steps in its docs. Making that visibility immediate inside the chat bar—before clicking Send—would prevent avoidable dead ends. For example (illustrative UI states, not observed statuses for every provider):

- `Claude Code — Available`
- `GitHub Copilot — CLI missing`
- `Codex — Authentication required`
- `OpenRouter — Connection not configured`

Each indicator should distinguish **installed**, **authenticated**, **reachable**, and **ready to execute**, with a direct one-click explanation and recovery action on any unavailable provider.

### 3. Smart Recovery

When a dependency check or prompt fails:
- Keep the developer's unsent or failed prompt intact in the editor so work is not lost.
- Display a structured recovery card showing the affected provider, failure category (e.g., *Missing CLI on PATH*), concise explanation, copyable Windows/macOS/Linux commands, documentation link, and a **Rescan & Retry** button.
- Offer a **Switch Provider** suggestion only with explicit user confirmation—never silently switching providers, since privacy guarantees, authentication, and billing differ across providers.

### 4. First Successful Task

An optional, lightweight guided starter task right after ReadyCheck passes—such as:
> *"Inspect this repository and identify its frontend, backend and database entry points."*

Running one small, read-only task first confirms that workspace access and provider connectivity actually work end-to-end before a developer invests time configuring custom agents like `crispo`.

### 5. Agent Configuration Preview

Before saving a custom agent, show a compact preview card summarizing:
- Agent name and purpose
- Assigned responsibilities and read-only vs. write permissions
- Delegation behavior and automation trigger
- Live availability of the selected provider and any configuration conflicts
- An optional **"Test with sample prompt"** check so users can separate *configuration saved* from *execution working*.

### 6. Developer Experience Metrics *(Proposed)*

To prioritize onboarding fixes using real usage patterns, the Code0 team could measure privacy-conscious, **opt-in** product metrics (never collecting source code, credentials, or prompt contents):
- Time to first successful agent response
- First-task completion rate
- Provider setup failure rate by failure category
- Recovery success rate after an error card
- Number of manual troubleshooting steps required
- Time spent resolving configuration issues
- Onboarding abandonment rate before first successful task

*(These are proposed telemetry metrics for the Code0 product team, not measured outcomes from this assessment.)*

---

## Independent Verification and Troubleshooting

To resolve the Copilot CLI dependency blocker, the following standard troubleshooting steps apply:

- **Recommended steps:**
  1. Check whether GitHub Copilot CLI is installed (`where.exe copilot` on Windows).
  2. Run `copilot --version` in a standalone PowerShell terminal.
  3. Sign in / authenticate the Copilot CLI account.
  4. Verify the executable directory is present on the Windows `PATH`.
  5. Restart VS Code so updated `PATH` entries are inherited.
  6. Confirm `copilot --version` works inside the integrated VS Code terminal.
  7. Retry a minimal read-only repository inspection prompt in Code0.
- **Actual completion status:** Steps 1–7 were **not executed to completion** during this session; therefore, recovery of the Copilot CLI provider remains **unresolved / pending verification**. No claim is made that installing the CLI resolved the session.

*(Note: All CRISP application code, 18 server tests, 2 client tests, production Vite build, and live API/UI verification were independently verified directly via Node.js, Supertest, MongoDB Atlas, and browser checks outside Code0.)*

---

## Code0 Assessment Activity Log

### A. Agent Setup & Exploration Activities (Completed)

| Activity | Intended objective | Action performed | Evidence | Actual outcome | Independent verification | Status |
|---|---|---|---|---|---|---|
| Workspace & UI exploration | Connect Code0 to the CRISP MERN workspace | Installed Code0, opened `Crisp`, inspected Chat, Git Tree, Functions, Tasks, and Graph | `docs/code0-evidence/01-code0-workspace.png` | CodeZero opened on `Crisp` in `asks first` mode | Confirmed screenshot shows workspace & tabs | **Completed** |
| Testing agent configuration | Prepare a dedicated testing workflow for CRISP | Selected and configured the `Test Writer` agent for CRISP test files | `docs/code0-evidence/01-code0-workspace.png` | `Test Writer` agent configured in CodeZero UI | Visually verified `Agent: Test Writer` in panel | **Completed (setup only)** |
| Custom `crispo` agent creation | Define a tailored reviewer for CRISP rules | Created custom agent `crispo` with CRISP context, review scope, and delegation rules | User session notes | Agent definition configured and saved | Confirmed against CRISP scope (`AGENTS.md`) | **Completed (setup only)** |

### B. Planned Technical Review Activities (Blocked by Provider Prerequisite)

| Activity | Intended objective | Action performed | Evidence | Actual outcome | Independent verification | Status |
|---|---|---|---|---|---|---|
| 1. Architecture review | Review Express/React separation, route ordering, and MongoDB lifecycle | Prepared structured review prompt and attempted execution | Error message from CodeZero session | Blocked by missing Copilot CLI / PATH error | Verified `app.js`/`server.js` manually instead | **Attempted / Blocked** |
| 2. Security and validation review | Audit allowlists, regex escaping, and partial `PATCH` state checks | Prepared validation review scope for `crispo` agent | Error message from CodeZero session | Blocked before model execution | Verified via `incidents.test.js` (12 DB tests) | **Attempted / Blocked** |
| 3. Similarity algorithm and analytics review | Review scoring weights (`3/3/2/1`) and `$facet` insights aggregation | Prepared algorithm & aggregation inspection task | Error message from CodeZero session | Blocked before model execution | Verified via `similarity.test.js` & `insights.test.js` | **Attempted / Blocked** |
| 4. Testing and regression review | Evaluate unit/integration test coverage and isolation guards | Selected `Test Writer` agent and prepared test review | `docs/code0-evidence/01-code0-workspace.png` + CLI error | Blocked before agent response | Ran `npm test` directly (`20/20` tests passed) | **Attempted / Blocked** |
| 5. Code quality and documentation review | Cross-check docs, schema limits, and frontend form behavior | Prepared final maintainability review prompt | Error message from CodeZero session | Blocked before model execution | Verified `npm run build` and link checks manually | **Attempted / Blocked** |

---

## Official Documentation References

- **Code0 VS Code Marketplace:** https://marketplace.visualstudio.com/items?itemName=frigga.code0
- **Code0 Documentation:** https://www.frigga.cloud/docs/code0
- **Installation and Connection Guide:** https://www.frigga.cloud/docs/code0/install-and-connect

Official documentation notes that Code0 intentionally integrates with locally installed coding-agent CLIs (such as GitHub Copilot, Claude Code, and Codex) and also documents an **OpenRouter** connection option that does not require a separate local agent CLI. This report reflects my actual local setup attempt with the CLI provider path rather than a full evaluation of every supported provider.

---

## Final Reflection

Code0 presents a thoughtful approach to structured AI-assisted software engineering. Its custom agent model, project-specific context, workflow separation, and human-in-the-loop approval (`asks first`) show clear potential for teams managing complex repositories.

At the same time, my experience underscored how much reliable onboarding, upfront provider readiness checks, and actionable recovery UX matter. When an extension looks configured and ready until the exact moment a prompt fails on an external CLI prerequisite, momentum breaks immediately. An AI development tool should not only help developers understand complex codebases—it should also make its own operational requirements clear and recoverable.

**A tool designed to reduce engineering complexity should make its own complexity easier to understand.**
