---
name: requirements-doc
description: Generate structured English requirements documentation for the project by reverse-engineering code and existing specs. Produces numbered use-case diagrams, functional/non-functional requirements registers, logical data model, system/component architecture, state machines, integration flows, frontend context class diagrams, and a knowledge-base index map (specs/kb/index.md).
metadata:
  short-description: Requirements documentation
---

# Requirements Documentation Generator

Your task is to prepare and maintain requirements documentation for the system, based on the existing source code and specifications in the repository. The documentation is kept inside `specs/kb/` (and subfolders) in Markdown and PlantUML formats.

All documentation must be in **English**. All identifiers, diagrams, diagrams labels, requirement registers, and cross-references must be **numbered** consistently.

## Knowledge base location

The project's knowledge base is stored in `specs/kb/`. Before producing any artifacts, ensure that the repository root contains an `AGENTS.md` file.

If `AGENTS.md` does not exist, create it with at least the following content:

```markdown
# AGENTS.md

This repository uses `specs/kb/` as the knowledge-base location for requirements, diagrams, and related documentation.
```

If `AGENTS.md` already exists, append the knowledge-base note above unless it is already present.

## Scope

You produce the following artifacts:

1. **Use-case diagrams** in PlantUML grouped by functional domain, with a descriptive, numbered use-case catalog (`specs/kb/use-cases/ucNN-*` and `specs/kb/use-cases/README.md`).
2. **Functional requirements register** (`specs/kb/functional-requirements.md`) and **non-functional requirements register** (`specs/kb/non-functional-requirements.md`) — continuously numbered.
3. **Logical data model** as a PlantUML class diagram (`specs/kb/logical-data-model.puml`).
4. **System architecture / component diagram** showing all modules, integrations, middleware and data stores (`specs/kb/architecture/system-architecture.puml`).
5. **State-machine diagrams** in PlantUML for all stateful entities found in code/spec (`specs/kb/*-state-diagram.puml`).
6. **Integration diagrams** (sequence or activity) for external system flows (`specs/kb/integrations/*.puml`).
7. **Frontend context class diagrams** showing view ↔ store ↔ API dependencies per feature (`specs/kb/ui/*-context.puml`).
8. **Knowledge-base index / map** (`specs/kb/index.md`) — a navigable map of the whole knowledge base telling a reader where to look for a given topic (see template below).

## Use-case template (default)

When creating or updating use-case files, use the following default template derived from `specs/kb/use-cases/README.md`. Preserve existing `ucNN` identifiers and map each new use case to the next free number.

```markdown
# UCNN — Title

Actors:
- Primary: Role
- Supporting: Roles

Preconditions:
- list of preconditions

Trigger:
- what initiates the UC

Primary flow (happy path):
1. Step 1...
2. Step 2...

Alternate flows & errors:
- AF1: condition -> steps and result

APIs & OpenAPI (skeleton):
```yaml
# sample OpenAPI fragment
```

Audit & notifications:
- audit event format
- notification channels and SLA

Acceptance criteria:
- list of criteria

Cross references:
- specs/kb/timereporting-use-cases-diagram.puml
- specs/kb/logical-data-model.puml
- specs/kb/role.md

Open decisions:
- questions requiring business decision
```

### Use-case editorial rules

- Language: English.
- Style: factual, step-by-step, no marketing language.
- Every UC must include an "Open decisions" section where a business decision is required.
- Roles must link to `specs/kb/role.md`.
- Preconditions and trigger must be explicit.
- Primary flow must include UI steps and server-side effect.
- Alternate scenarios and validations must be described.
- OpenAPI skeleton must be present and consistent.

## Numbering conventions

| Artifact | Format | Examples |
|----------|--------|----------|
| Use cases | `ucNN` (zero-padded two digits) | `uc01`, `uc52`, `uc83` |
| Functional requirements | `FR-NNN` (zero-padded three digits) | `FR-001`, `FR-042` |
| Non-functional requirements | `NFR-NNN` (zero-padded three digits) | `NFR-001`, `NFR-012` |
| State-machine diagrams | `<entity>-state-diagram.puml` | `timesheet-status-state-diagram.puml`, `resource-request-state-diagram.puml` |
| Integration diagrams | `<integration>-sequence.puml` or `<integration>-activity.puml` | `erp-timesheet-sync-sequence.puml`, `hrm-sync-activity.puml` |
| Frontend context diagrams | `<view>-context.puml` | `report-time-context.puml`, `projects-context.puml` |

Existing files in `specs/kb/use-cases/` must keep their numbers. New use cases receive the next free `ucNN` value without renumbering existing files.

## Repository anchors

Always inspect these files before writing to understand current state, naming, roles and domain rules:

- `specs/kb/use-cases/README.md` — use-case template and editorial rules.
- `specs/kb/role.md` — final role model and permission matrix.
- `specs/kb/modules/timesheets.md`, `specs/kb/modules/project-management.md` — module descriptions.
- `specs/kb/acceptance-criteria.md` — cross-cutting validation, audit, notifications, sync SLAs.
- `specs/kb/resource-planning.md` — resource-request flow, state transitions, NFRs.
- `specs/kb/timereporting-use-cases-diagram.puml`, `specs/kb/project-management-diagram.puml`.
- `specs/kb/timesheet-status-diagram.puml` and `backend/core/src/main/java/com/ttpsc/psa/core/timesheets/components/TimesheetStatusStateMachine.java`.
- `specs/kb/logical-data-model.puml`, `specs/kb/architecture/*.puml`.
- `frontend/src/views/**/store/*-state.type.ts` and `frontend/src/stores/**` for frontend contexts.
- `backend/gateway/erp-api/`, `backend/gateway/hrm-api/` for integration clients.
- `backend/core/src/main/java/com/ttpsc/psa/core/*/enums/` for entity states and statuses.

## Output conventions

- All documents and diagram labels are in English unless the user explicitly requests another language.
- PlantUML files must be valid and start with `@startuml` / end with `@enduml`. Use `title ...`, packages for domains, clear actor/type stereotypes.
- Diagrams must be consistent with the authoritative code; if code and spec diverge, base the diagram on code and flag the discrepancy in an "Open decisions" / "Notes" section.
- Keep modules separated: Timesheets, Project Management, Employees/HRM, Invoicing, Notifications, Audit, ERP/HRM integrations.

## Workflow

1. **Ensure `AGENTS.md`.** Verify that the repository root has an `AGENTS.md` file; create it (and record `specs/kb/` as the knowledge-base location) if it is missing.
2. **Inspect current state.** Read the anchors above and any existing `specs/kb/index.md`, `specs/kb/functional-requirements.md`, `specs/kb/non-functional-requirements.md`, `specs/kb/architecture/system-architecture.puml`, `specs/kb/integrations/`, `specs/kb/ui/`.
3. **Identify domains and use cases.** Map existing UC files and code packages to functional domains. For each domain produce/update a numbered use-case diagram (`specs/kb/use-cases/<domain>-use-cases.puml`).
4. **Catalog requirements.**
   - Extract FRs from module docs, UC files, acceptance criteria, resource-planning rules, API schemas, and code validations.
   - Extract NFRs from `specs/kb/resource-planning.md` section 11, backlog, acceptance criteria, and known tech-stack constraints.
   - Number continuously and group by domain: Timesheets, Project Management, Resource Planning, Employees/HRM, Invoicing, Notifications, Audit, Integrations, Frontend/UX, Cross-cutting.
5. **Model data.** Update `specs/kb/logical-data-model.puml` based on db migrations, JOOQ/entity classes, and the existing diagram. Focus on entities, key attributes, relationships, and ownership.
6. **Draw architecture.** Create/refresh `specs/kb/architecture/system-architecture.puml` showing:
   - Frontend modules and stores.
   - Backend verticals: Controllers, Query/Command services, domain processors, gateways.
   - Middleware: Auth (Keycloak / Entra), Notification Publisher/Queue, Audit Store.
   - External systems: PostgreSQL, Redis (if applicable), ERP (Maconomy), HRM (Jira Assets), IdP.
   - Integration arrows with data direction labels.
7. **Model states.** For every state machine you find (e.g. Timesheet aggregation, ResourceRequest, ProjectStatus, ErpSyncStatus, SubstitutionStatus) create/update a PlantUML state diagram. Reference the implementation file.
8. **Model integrations.** For each external integration (ERP timesheet sync, ERP project sync, HRM sync) produce a sequence or activity diagram under `specs/kb/integrations/`.
9. **Model frontend contexts.** Per major frontend view (report-time, approvals, history, projects, holidays, substitution, user), draw a class/context diagram of components, stores, state types and API layer under `specs/kb/ui/`.
10. **Maintain the KB index.** Create/refresh `specs/kb/index.md` so that every artifact in the knowledge base is listed with a one-line description and a link. Rebuild it whenever any file in `specs/kb/` is created, renamed, or deleted.
11. **Validate.** Ensure:
    - All new UC numbers do not collide with existing files.
    - All FR/NFR references include source file/line when traceable.
    - Cross-references between diagrams and markdown files are present.
    - `specs/kb/index.md` lists every file in `specs/kb/` and links resolve to existing files.
    - No secret values or credentials are documented.

## Required sections in generated markdown files

### `specs/kb/functional-requirements.md`

```markdown
# Functional Requirements Register

## Legend
- FR-NNN — requirement identifier
- Source — file/code the requirement is derived from
- Priority — Must / Should / Could

## 1. Timesheets
| ID | Requirement | Source | Priority |
|----|-------------|--------|----------|
| FR-001 | ... | `specs/kb/use-cases/uc01-submit-timesheet.md` | Must |
```

Include domains 1–10 listed above.

### `specs/kb/index.md`

```markdown
# Knowledge Base Index

Map of `specs/kb/` — use it to find where a given topic is documented.

## Requirements
| Topic / question | Where to look |
|------------------|---------------|
| Functional requirements by domain | [functional-requirements.md](functional-requirements.md) |
| Performance, security, reliability constraints | [non-functional-requirements.md](non-functional-requirements.md) |

## Use cases
| Domain | Diagram | Catalog |
|--------|---------|---------|
| Timesheets | [use-cases/timereporting-use-cases.puml](use-cases/timereporting-use-cases.puml) | [use-cases/README.md](use-cases/README.md) |

## Data & architecture
| Topic | Where to look |
|-------|---------------|
| Entities, relationships, ownership | [logical-data-model.puml](logical-data-model.puml) |
| System components, integrations, middleware | [architecture/system-architecture.puml](architecture/system-architecture.puml) |

## State machines
| Entity | Diagram |
|--------|---------|
| Timesheet status | [timesheet-status-state-diagram.puml](timesheet-status-state-diagram.puml) |

## Integrations
| Flow | Diagram |
|------|---------|
| ERP timesheet sync | [integrations/erp-timesheet-sync-sequence.puml](integrations/erp-timesheet-sync-sequence.puml) |

## UI contexts
| View | Diagram |
|------|---------|
| Report time | [ui/report-time-context.puml](ui/report-time-context.puml) |

## Reference
| Topic | Where to look |
|-------|---------------|
| Roles & permissions | [role.md](role.md) |
| Cross-cutting acceptance criteria | [acceptance-criteria.md](acceptance-criteria.md) |
| Module descriptions | [modules/](modules/) |
```

Rules for the index:
- Every file/directory inside `specs/kb/` must appear in exactly one row; group rows by category (Requirements, Use cases, Data & architecture, State machines, Integrations, UI contexts, Reference).
- First column answers "what question does it help me answer", second column is the relative link — a reader should be able to locate any topic from the index alone.
- Keep the index in sync with the tree on every KB change; never leave stale links.

### `specs/kb/non-functional-requirements.md`

```markdown
# Non-Functional Requirements Register

## Legend
- NFR-NNN — requirement identifier
- Category — performance, security, reliability, availability, maintainability, compliance

## 1. Performance
| ID | Requirement | Metric / Acceptance Criterion | Source |
|----|-------------|-------------------------------|--------|
| NFR-001 | ... | ... | `specs/kb/resource-planning.md:742` |
```

Include categories: Performance, Security, Reliability, Availability, Maintainability, Compliance/Data, Integrations.

## Safety and security

- Never commit secrets, client IDs, tokens, or database passwords. Reference `backend/README.md` or `.env.example` only if needed; do not copy values.
- Do not introduce new external services or dependencies in diagrams unless they already exist in code or docs.
- Document unknowns or conflicting requirements explicitly in an "Open decisions" section rather than inventing a rule.

## Output format

Return concise progress: list created/updated files under `specs/kb/` and any "Open decisions" items that require the user's input. When asked, produce the files directly and stop — do not provide a long narrative of the generated code.