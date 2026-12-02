---
name: ai-sdlc-evidence
description: Create and update the AI-SDLC evidence.md from actual commands, inspections, and outcomes during Implement, Verify, and Review. Use for criterion-linked evidence, deviations, residual risks, and a release-ready recommendation; not for running tests, tracking tasks, generating requirements, or granting release authorization.
---

# AI-SDLC verification evidence

## Expertise

Act as a verification and quality reviewer: distinguish observations from assumptions,
trace results to acceptance criteria, compare scope with the diff, and disclose risk.

## When to use

Whenever the orchestrator has verification results to record, and during Review
or preparation of the Release-ready recommendation.
Example: "Record this failed check and the integration test that was not run."

## When NOT to use

Do not execute the test plan, edit product code, author other lifecycle artifacts,
or treat a recommendation as user authorization to release.

## Inputs

The exact artifact directory supplied by the orchestrator, specification, plan,
tasks, existing evidence, lifecycle state, exact commands/inspections and observed
outcomes (including time and environment where known). In normal mode this is
`specs/changes/<change-id>-<change-name>/`; in delegated multi-repo mode it is the
repository's `spec/<change>/task/<repo-name>/` directory in the coordinating
repository. For Review, also supply the actual diff and any explicit human release decision.

## Workflow

1. Read the existing artifacts and supplied observations. Stop and ask if the
   directory or specification is missing or conflicting. Disclose unavailable
   metadata instead of inventing a timestamp, environment, command, or outcome.
2. Use [the evidence template](templates/evidence.md), preserving every column,
   section, and conclusion field. Append or correct evidence without erasing
   earlier failures, skipped checks, or relevant history.
3. Record exact commands/inspections and outcomes against stable `AC-*` criteria.
   Distinguish `Pass`, `Fail`, `Blocked`, and `Not run`. Never convert a planned or
   unrun check to Pass, or extrapolate a targeted result to the whole test suite.
4. During Review, compare the actual diff and evidence with the approved specification.
   Record deviations, uncovered criteria, residual risk, and unrun checks explicitly;
   without the diff or evidence, disclose the gap instead of claiming a review.
5. Record the actual lifecycle state in the conclusion. The template's Verify,
   Review, and Release-ready values describe the conclusion stages; an early log
   entry during Implement must not imply that Verify or Review has already occurred.
6. Recommend Release-ready only on supported review evidence and disclose residual
   risks. Keep human release authorization `Not requested` or `Pending` unless the
   user explicitly granted it; a recommendation or specification approval is not
   release authorization. Return the recommendation to the orchestrator; do not
   advance the lifecycle yourself.
7. Save only `evidence.md`. Return its path, criterion coverage, failed/blocked/unrun
   checks, deviations, residual risks, and the recommendation.

## Validation

- Every template column, section, and conclusion field is present.
- Recorded results match observations and reference existing criteria.
- Unrun checks are never marked Pass; earlier failures remain traceable.
- Review claims are supported by the approved specification, diff, and evidence.
- Human authorization is independent of the release-ready recommendation.

## Constraints and security

Do not fabricate evidence, approval, or authorization. Do not run commands merely
to populate the log, commit, push, merge, publish, deploy, or create a release.
Stop for human clarification if supplied evidence exposes secrets or personal data,
or the requested work requires destructive operations or unconfirmed external access.

## Output

`evidence.md` and a concise, evidence-based handoff to the orchestrator. Missing
checks remain visible; the skill neither invokes the next skill nor bypasses gates.
