# Code0 Product Feedback & Onboarding Proposal

**Author:** Ryali Vithala Kameswara Balaji  
**Context:** Frigga Cloud Labs Software Developer Intern Assessment (`CRISP` MERN project)  
**Scope:** Developer onboarding and provider readiness UX feedback based on first-hand installation and agent configuration in VS Code.

---

## Executive Summary

Code0 offers promising building blocks for structured AI engineering—custom agents (`crispo`), specialized roles (`Test Writer`), repository context, and `asks first` approval controls. However, during first-time setup on Windows, missing external provider prerequisites (specifically GitHub Copilot CLI installation/PATH configuration) were only surfaced after workspace setup, agent customization, and prompt submission. Introducing early preflight checks (**ReadyCheck**), live **Provider Health Monitoring**, and **Smart Recovery** would substantially reduce onboarding abandonment without changing Code0's local-first, bring-your-own-provider architecture.

## Observed Onboarding Problem

A developer can install Code0, open a repository, configure specialized agents, and compose a detailed prompt—only to hit a blocking external CLI error at execution time:

> `"GitHub Copilot CLI is not installed, or it is not on this machine's PATH..."`

This creates late-stage friction because UI readiness ("extension installed" and "agent configured") looks indistinguishable from execution readiness ("provider installed, authenticated, and on `PATH`").

## User Journey

### Current Friction Path
Install extension → Open workspace → Configure custom agents → Compose detailed prompt → Submit → **Hit missing CLI/PATH error** → Context-switch to terminal troubleshooting.

### Proposed Onboarding Journey *(Proposed Improvement — Not Implemented in Code0)*

```mermaid
flowchart LR
  A[Install extension] --> B[Select workspace]
  B --> C[Run readiness checks]
  C --> D[Resolve missing prerequisites]
  D --> E[Verify provider]
  E --> F[Run first task]
  F --> G[Configure specialized agents]
```

## Technical Root-Cause Hypothesis

1. **Late dependency validation:** Provider CLI presence (`PATH` resolution, executable version, auth state) is checked lazily at prompt invocation rather than proactively when the CodeZero panel initializes or when a provider is selected.
2. **Conflated UI states:** Extension initialization, agent metadata persistence, and provider runtime availability share the same apparent "ready" chat surface.
3. **No fallback guidance in-flow:** When one CLI provider fails, users are not guided toward in-place recovery commands or explicitly offered an alternative configured option (such as OpenRouter).

## Proposed ReadyCheck Feature

**Code0 ReadyCheck** is a lightweight preflight diagnostic panel displayed before the first task:
- Checks: VS Code compatibility, workspace detection, Git availability, provider CLI binary, version compatibility, `PATH` lookup, safe auth state, connectivity, repo indexing, agent config, and permissions.
- Statuses: `Ready`, `Action required`, `Unavailable`, `Checking`, `Unknown`.
- Non-destructive Windows/macOS/Linux instructions (install command, `copilot --version`, sign-in command, `where.exe` PATH check, and manual **Rescan**)—never silently installing software or authenticating without consent.

## Provider Health Monitoring

While Code0 already documents provider detection and troubleshooting, surfacing a compact status badge directly in the chat bar improves timing and clarity. Illustrative states:
- `Claude Code — Available`
- `GitHub Copilot — CLI missing`
- `Codex — Authentication required`
- `OpenRouter — Connection not configured`

Distinguishes **installed**, **authenticated**, **reachable**, and **ready to execute**, with a clickable explanation on any unavailable item.

## Smart Recovery Workflow

Replace raw error banners with a structured recovery card that:
- Preserves the user's unsent/failed prompt.
- Identifies the affected provider and failure category.
- Shows copyable OS-specific troubleshooting commands, doc links, and a **Rescan & Retry** button.
- Optionally suggests switching to another configured provider **only after explicit user confirmation** (respecting privacy, auth, and billing boundaries).

## Guided First-Task Experience

After ReadyCheck passes, offer an optional one-click starter task before custom agent setup—for example:
> *"Inspect this repository and identify its frontend, backend and database entry points."*

This confirms workspace read access and provider execution in under a minute.

## Agent Configuration Preview

Before saving a custom agent (`crispo`), show a compact summary card covering name, purpose, responsibilities, read/write permissions, delegation rules, automation trigger, live provider status, and any conflicts—plus an optional **"Test with sample prompt"** action.

## Suggested Implementation Priorities

| Priority | Proposed Improvement | Rationale |
|---|---|---|
| **P0** | Early provider readiness validation | Prevents late failures after agent and prompt investment |
| **P0** | Actionable dependency error recovery | Preserves prompts and gives copyable fixes + rescan |
| **P1** | Provider health visibility | Makes installed vs. authenticated vs. ready clear in chat |
| **P1** | Guided first successful task | Proves end-to-end execution early with minimal friction |
| **P2** | Agent configuration preview | Validates permissions, conflicts, and provider status pre-save |
| **P2** | Optional developer experience analytics | Measures onboarding drop-off via privacy-safe opt-in metrics |

## Proposed Success Metrics

*(Proposed product telemetry, opt-in only, excluding code, credentials, and prompts — not measured data):*
- Time to first successful agent response
- First-task completion rate
- Provider setup failure rate and recovery success rate
- Manual troubleshooting steps and time spent per error
- Onboarding abandonment rate prior to first successful task

## Expected Benefits

- Shorter time from VS Code Marketplace install to first successful AI response.
- Fewer support/abandonment issues caused by local `PATH` and CLI mismatches.
- Higher developer confidence before adopting multi-agent and automation workflows.

## Limitations of This Evaluation

- Based on a single Windows workstation evaluation during an internship assessment.
- Execution failed on the Copilot CLI prerequisite before testing repository graph indexing, parallel execution, or OpenRouter setup.
- Observations reflect one developer's onboarding path and do not claim that Code0 fails across all environments or providers.
