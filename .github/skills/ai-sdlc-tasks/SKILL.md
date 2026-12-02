---
name: ai-sdlc-tasks
description: Create and maintain the AI-SDLC tasks.md checklist from a specification and implementation plan. Use for acceptance-criteria-linked tasks, newly discovered subtasks, completion updates, and the Review checklist; not for designing the solution, running implementation, approving scope, or authoring verification evidence.
---

# AI-SDLC task tracking

## Expertise

Act as an implementation coordinator: decompose the plan into traceable work,
keep completion truthful, and maintain acceptance-criterion and evidence links.

## When to use

After planning, throughout Implement, and when updating the Review checklist.
Example: "Add the discovered validation subtask and record the completed task."

## When NOT to use

Do not replace specification or architectural work, implement tasks, or write the
evidence log. A checked task is not human approval or release authorization.

## Inputs

The exact artifact directory supplied by the orchestrator, `spec.md`, `plan.md`,
existing `tasks.md`, current lifecycle state, and observed completion or review
evidence for any requested checkbox updates. In normal mode this is
`specs/changes/<change-id>-<change-name>/`; in delegated multi-repo mode it is the
repository's `spec/<change>/task/<repo-name>/` directory in the coordinating repository.

## Workflow

1. Read the specification, plan, existing task list, and relevant evidence. Stop and
   ask if the directory or prerequisite documents are missing or conflicting.
2. Use [the task template](templates/tasks.md). Preserve its task format and all
   Review checklist items. Create stable `T*` identifiers and map tasks to existing
   `AC-*` criteria and planned checks; cover every criterion in the plan.
3. Keep the task list as the implementation todo list. Mark a task done only after
   its completion is established by observed work/evidence, not merely because it
   was scheduled, attempted, or requested. Preserve existing valid completion state.
4. Add newly discovered steps as subtasks under the corresponding task with criterion
   and planned-evidence links. Surface out-of-scope work to the orchestrator for
   approval rather than treating a new subtask as permission to expand the change.
5. During Review, update checklist items only against the actual diff and evidence.
   Keep unsupported items unchecked and disclose missing evidence or residual risks.
6. Save only `tasks.md`. Return completed and remaining task IDs, new subtasks,
   coverage gaps, and blocked review items to the orchestrator.

## Validation

- Task IDs are unique and every task/subtask has criteria and evidence links.
- All referenced criteria exist; planned work covers the acceptance criteria.
- All five original Review checklist items are present.
- No completion or checklist success is inferred from an unrun check.

## Constraints and security

Do not change specification approval, authorize release, edit product code, or
commit. Implementation still requires measurable criteria and an Approved
specification in the normal single-repository flow. In delegated multi-repo mode,
the orchestrator's verified review on the current PR revision is the approval
record when its state is `APPROVED` or its summary is exactly `approved`
(case-insensitive), even if the spec remains Draft. Stop for human clarification
on secrets, personal data, destructive operations, unconfirmed external access,
or missing safe inputs.

## Output

Updated `tasks.md` with truthful checkboxes and a concise handoff. The orchestrator,
not this skill, decides the next lifecycle action and invokes other skills.
