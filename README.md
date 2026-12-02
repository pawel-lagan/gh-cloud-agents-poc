# GitHub Copilot coding agent setup

`.github/workflows/copilot-setup-steps.yml` customizes the development environment used by GitHub Copilot coding agent. It is **not** a workflow that runs Copilot CLI or starts a coding task. Start tasks through GitHub's Copilot coding-agent experience; GitHub runs these setup steps before the agent begins.

## Multi-repository changes

Start a Copilot Cloud Agent task and select the `multi-repo-ai-sdlc` custom agent from `.github/agents/multi-repo-ai-sdlc.agent.md`. The agent consults the [repository catalog](spec/kb/project-repositories.md), checks out only repositories that need code changes into the ignored `workdir/<repo-name>/` before analyzing their source, then prepares a change containing only `spec/<change>/spec.md` and `task/<repo-name>/spec.md`. The agent must finish by requesting a **draft PR through Copilot Cloud Agent's native PR flow**; it must not stop at a text handoff or ask you to run Actions manually.

Mark the specification PR ready for review. On any submitted review, the **Forward PR review to Copilot** relay gathers the review summary and every inline comment with its file/line location, then posts them as an `@copilot` comment on the same PR. GitHub starts a follow-up Cloud Agent session in that PR context and retains its prior context/custom agent; the relay does not call the SDK or create a separate PR. A review is approved if GitHub's review state is `APPROVED` **or** its summary body is exactly `approved` (case-insensitive). On approval, Copilot first marks the parent spec and every selected repository task spec Approved with the same reviewer, date, and reviewed commit; only then does it delegate implementation to `ai-sdlc` (`.github/agents/ai-sdlc/agent.md`) for each project repository. If neither approval signal applies, it revises the specifications and keeps all of them Draft. During implementation, `ai-sdlc` updates only its task spec's `Status` after each completed phase: `Planned`, `Implemented`, `Verified`, then `Reviewed`. Each worker commits product changes in its repository's `workdir/<repo-name>/` and stores `plan.md`, `tasks.md`, and `evidence.md` alongside `task/<repo-name>/spec.md` in the coordinating specification PR. The orchestrator then creates or updates a draft target PR linked to the specification PR. The release-ready poller changes each accepted task spec to Release-ready and sets the parent spec to Release-ready only after every selected repository is ready.

Configure these secrets in the coordinating repository before the first run:

| Secret | Where | Access needed |
|---|---|---|
| `CROSS_REPO_TOKEN` | Actions and Agents | Fine-grained user token with access to the coordinating repository and all catalog target repositories. Grant **Contents: write**, **Pull requests: write**, and **Issues: write**; **Metadata: read** is automatic. Its owner must have write access to all these repositories and Copilot Cloud Agent entitlement. |

Configure the single `CROSS_REPO_TOKEN` value under **both Settings → Secrets and variables → Actions and Agents**. Remove the obsolete `COPILOT_REVIEW_RELAY_TOKEN`, `CROSS_REPO_READ_TOKEN`, `CROSS_REPO_PR_TOKEN`, and `COORDINATING_PR_TOKEN` secrets after updating the settings. The token must have the listed write permissions on both the coordinating repository and each target repository. Do not use GitHub MCP for PR reads or writes: use `gh` with `GH_TOKEN` set from `CROSS_REPO_TOKEN`, then read the PR back to verify the saved title/body. Because this token can write code and PR/issue metadata across all participating repositories and is available to Actions workflows, keep workflows on trusted default-branch code and protect changes to them.

Keep `.github/workflows/forward-review-to-copilot.yml` and `.github/workflows/reconcile-release-ready.yml` on the default branch and enable Actions. The first forwards specification reviews to Copilot; the second polls linked project PRs every ten minutes and forwards current `approved` reviews to the parent PR so the orchestrator can aggregate Release-ready statuses. Both require write-authorized review activity. See the [workflow notes](spec/kb/copilot-workflow.md#multi-repository-implementation) for review aggregation and session continuation.

`multi-repo-ai-sdlc` is the Cloud Agent orchestrator and explicitly enables Copilot's `agent` tool so it can invoke the repository worker after approval. `.agents/agents/ai-sdlc.agent.md` is the discoverable subagent mirror of `.github/agents/ai-sdlc/agent.md`; keep these files identical. `copilot-setup-steps.yml` remains limited to runner and environment preparation. Both relays run on `[self-hosted, linux]`; the review relay checks out the trusted PR base revision, never PR-controlled workflow code.

## Setup workflow

The setup file must be present on the repository's default branch. Its `copilot-setup-steps` job checks out the resumed PR revision, resets it and removes untracked and ignored workspace contents (including stale `workdir/` checkouts), then restores only target repositories selected by `task/<repo-name>/spec.md` files changed in that PR. It uses the trusted default-branch checkout helper and `CROSS_REPO_TOKEN`; the helper applies a transient HTTP authorization header and does not save credentials in the clone. Finally it reports the environment on a runner matching both `self-hosted` and `linux`. If several runners have these labels, GitHub may use any of them; the job is no longer pinned to `d54b6199bace`. This repository has no language dependencies to install at setup time. The `workflow_dispatch` trigger is only for manually testing the setup job; it does not take a prompt or start the agent.

## Self-hosted runner

The current selector can match the regular Docker Compose runner, but it does not require ARC. The [GitHub changelog](https://github.blog/changelog/2025-10-28-copilot-coding-agent-now-supports-self-hosted-runners/) documents self-hosted Copilot coding-agent environments using ARC runner scale sets. For the documented self-hosted configuration, deploy an ARC scale set and replace `runs-on: [self-hosted, linux]` with its scale-set name.

GitHub recommends ephemeral, single-use runners for Copilot coding agent. Self-hosted environments also require network controls for the GitHub endpoints listed in [GitHub's setup guide](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-environment); the integrated Copilot firewall must be disabled when using self-hosted runners. Do not use a persistent runner for untrusted pull-request code.

The Docker Compose runner and its workflow jobs run as `root` inside the container. Treat workflows and checked-out code as fully trusted; do not use this persistent runner for untrusted pull requests. If you are starting it for other Actions jobs, run these commands from `runner/`:

```bash
docker compose up -d
docker compose logs -f runner
```

You can manually test `copilot-setup-steps.yml` from **Actions → Copilot Setup Steps → Run workflow**. A successful setup-job run only verifies the environment setup; it does not launch Copilot.
