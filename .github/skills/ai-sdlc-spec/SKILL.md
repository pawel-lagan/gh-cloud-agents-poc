---
name: ai-sdlc-spec
description: Create or update the AI-SDLC spec.md with measurable acceptance criteria during Intake and Specify. Use for a change specification, scope, verification strategy, or a specification revision; not for implementation plans, task lists, verification evidence, or the system knowledge base.
---

# AI-SDLC specification

## Expertise

Act as a requirements analyst: separate the observable problem and outcome from
implementation, bound scope and compatibility, and write measurable acceptance criteria.

## When to use

During Intake and Specify, when the orchestrator needs a new or revised `spec.md`.
Example: "Draft the change specification for the supplied export requirement."

## When NOT to use

Do not generate `plan.md`, `tasks.md`, `evidence.md`, or knowledge-base documentation.
Do not implement the change or approve it.

## Inputs

The exact specification directory supplied by the orchestrator, user intent, known
constraints, repository instructions, relevant knowledge-base references, and any
existing specification. In normal mode the directory is
`specs/changes/<change-id>-<change-name>/`; in multi-repo mode it is the supplied
`spec/<change>/` or `spec/<change>/task/<repo-name>/` directory. The orchestrator
supplies the sequential ID (starting at `0001`), meaningful name, and current state.

## Workflow

1. Read the supplied context and existing `spec.md` before editing. If the change
   directory, problem, desired outcome, or scope is ambiguous, stop and ask.
   Report missing `AGENTS.md` or knowledge-base context; do not invent their contents.
2. Use [the specification template](templates/spec.md). Preserve every section and
   field. The stack choices are retained examples, not evidence of an installed
   toolchain; fill the field from verified project context.
3. Describe the problem, outcome, scope, exclusions, constraints, risks, and open
   questions. Do not prescribe implementation unless it is a real constraint.
4. Assign stable `AC-*` identifiers to measurable criteria and map each criterion
   to required evidence in the verification strategy. Preserve existing identifiers
   when updating the specification.
5. New specifications start at `Status: Draft` with blank approval fields. Record
   approval only when explicitly provided by the user for that revision; never infer
   it from an instruction to continue. If a requested revision changes approved
   scope or criteria, surface the change and request renewed human approval.
6. Save only `spec.md` in the supplied directory. Return its path, status, criterion
   IDs, missing inputs, and the approval needed by the orchestrator.

## Validation

- Every template section and metadata field is present.
- Criteria are observable and each has a verification-strategy row.
- No approval is fabricated or silently carried over to changed scope.
- No product code or other lifecycle artifact was modified.

## Constraints and security

Creating a specification does not authorize product-code edits. In the normal
single-repository flow, the orchestrator must enforce `Status: Approved` and
measurable criteria before implementation. In delegated multi-repo mode, only the
orchestrator may validate the parent PR review gate: review state `APPROVED` or an
exact `approved` review summary on the current revision. This skill never grants or
infers that authorization itself.
Do not commit, publish, deploy, or advance the lifecycle on the user's behalf.
If inputs require secrets, personal data, destructive operations, or unconfirmed
external access, stop and request a safe, human-confirmed scope instead.

## Output

A draft or explicitly authorized revision of `spec.md`, plus a concise handoff
describing gaps and the next approval boundary. Do not invoke the next skill.
