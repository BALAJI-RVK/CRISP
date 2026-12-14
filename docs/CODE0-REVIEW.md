# Code0 VS Code Marketplace Review Draft

*Status: Draft prepared for developer review. Do not publish externally without confirming final wording and selecting your own rating.*

---

I tried Code0 (CodeZero) inside Visual Studio Code while completing a full-stack MERN project (`CRISP`). What stood out immediately is the product's engineering-first layout: separating **Chat**, **Git Tree**, **Functions**, **Tasks**, and **Graph** inside one VS Code panel, paired with specialized agent configuration (such as testing vs. review agents) and an `asks first` approval gate before modifying files. Those concepts feel genuinely aligned with real software workflows rather than generic chat.

However, my first-time setup hit a snag at execution time. After opening the workspace, configuring custom agents, and preparing a structured review prompt, submitting the task failed because GitHub Copilot CLI was not installed or available on my Windows `PATH`. Because no preflight check flagged the missing CLI during setup, the blocker only surfaced after I had already invested time configuring the workflow.

Adding an upfront provider readiness check (e.g., verifying CLI installation, `PATH`, and sign-in status before prompt submission) plus in-panel recovery commands would make onboarding much smoother. Promising architecture and agent controls—making the first successful run effortless will unlock its full value.
