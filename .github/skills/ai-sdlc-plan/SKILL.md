---
name: ai-sdlc-plan
description: Create or update the AI-SDLC plan.md from a change specification during Plan and implementation replanning. Use for design, impact mapping, verification order, and rollback planning; not for drafting requirements, tracking task completion, recording test results, or implementing product code.
---

# AI-SDLC implementation plan

## Expertise

Act as a software architect: choose the smallest design satisfying the specification,
map impact and risk, compare alternatives, and sequence verification and recovery.

## When to use

When the orchestrator needs `plan.md` or must realign it with approved criteria.
Example: "Prepare an implementation plan for this approved specification."

## When NOT to use

Do not write the specification, task list, evidence log, or product implementation.
Planning recovery is not permission to deploy or execute a rollback.

## Inputs

The exact artifact directory supplied by the orchestrator, `spec.md`, repository
instructions, relevant code and knowledge-base context, current lifecycle state,
available implementation skills, and an existing `plan.md` if present. In normal
mode this is `specs/changes/<change-id>-<change-name>/`; in delegated multi-repo
mode it is the repository's `spec/<change>/task/<repo-name>/` directory in the
coordinating repository.

## Workflow

1. Read the specification and existing plan. Stop and ask if the specification,
   measurable criteria, or change directory is missing or ambiguous.
2. Use [the plan template](templates/plan.md), retaining every field and section.
   Record the actual specification status. A draft plan is not approval and cannot
   unlock implementation; normal lifecycle progression remains the orchestrator's job.
3. Select the implementation skill only from those actually available and appropriate
   to the verified stack. The template names are retained examples, not installed
   capabilities. If no matching skill exists, disclose that gap rather than inventing one.
4. Describe the smallest viable design and rejected alternatives. Map each affected
   area/file to the intended change, stable `AC-*` identifiers, and risk. Preserve
   compatibility and stay within scope; surface changes requiring human approval.
5. Preserve verification order: fast feedback, focused tests, broader suite/static
   analysis, then conditional platform or dynamic analysis. Plan rollback or recovery
   without executing it.
 6. Save only `plan.md`. During implementation, update it against the same criteria
    without changing approved scope, criteria, or approval metadata. In delegated
    multi-repo work, the `ai-sdlc` orchestrator may update only the task spec's
    `Status` field at completed phase gates. Return its path, checked status,
   criterion coverage, skill selection or gap, and risks to the orchestrator.

## Validation

- Every template section and metadata field is present.
- Impact-map references resolve to specification criteria and cover the planned scope.
- The recorded status and available skill match actual inputs.
- Planned commands are not represented as executed evidence.

## Constraints and security

Do not approve a specification, edit product code, run a deployment, or commit.
Product-code changes remain blocked until `spec.md` is Approved with measurable
acceptance criteria in the normal single-repository flow. In delegated multi-repo
mode, the orchestrator's validated review on the current PR revision satisfies the
approval gate when the review state is `APPROVED` or its summary is exactly
`approved` (case-insensitive), even if the spec still says Draft. Do not change
approval metadata or silently expand scope.
Stop for human clarification if safe inputs are missing or the task requires secrets,
personal data, destructive operations, or unconfirmed external access.

## Output

`plan.md` and a concise handoff with unresolved design risks and missing inputs.
Do not invoke the next skill or claim a gate passed.
