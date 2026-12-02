# Copilot instructions

For every task in this repository, use the `multi-repo-ai-sdlc` custom agent as the primary agent that owns and executes the task. Its instructions are in [`.github/agents/multi-repo-ai-sdlc.agent.md`](agents/multi-repo-ai-sdlc.agent.md).

Do not select or invoke `ai-sdlc` as the primary task agent. `ai-sdlc` is only the delegated single-repository implementation worker, invoked by `multi-repo-ai-sdlc` after the specification approval gate and only for the repositories selected by that orchestrator.

Follow the selected agent's workflow, approval gates, repository boundaries, and artifact paths. The `copilot-setup-steps.yml` workflow prepares the environment; it is not the task agent or a substitute for the custom agent instructions.
