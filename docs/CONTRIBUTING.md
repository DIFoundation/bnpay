# Development Workflow and Contribution Guide

## Branching

Suggested branches: - `main`: stable, deployable baseline. - `develop`:
integration branch if needed. - `feat/<short-name>`: feature work. -
`fix/<short-name>`: bug fixes. - `docs/<short-name>`: documentation
changes.

## Commit conventions

Use concise conventional commits: - `feat: add public token transfer` -
`fix: handle rejected wallet signature` - `docs: update privacy model` -
`test: cover spending guard limit boundary`

## Pull request checklist

-   [ ] Requirement/task ID referenced.
-   [ ] Acceptance criteria met.
-   [ ] Tests added or updated.
-   [ ] No secrets or sensitive logs.
-   [ ] Error/loading states handled.
-   [ ] Docs updated.
-   [ ] Privacy implications reviewed.
-   [ ] Build and lint pass.

## Coding conventions

-   TypeScript strict mode.
-   Validate external inputs with schemas.
-   Keep protocol SDK calls inside adapters.
-   Avoid direct SDK calls from UI components.
-   Keep transaction construction separate from UI rendering.
-   Never trust client-only financial policy checks.
-   Pin protocol package versions.
-   Avoid introducing dependencies without a reason.

## Definition of ready

A task is ready when its scope, dependencies, acceptance criteria and
test expectations are clear.

## Definition of done

A task is done only when implemented, tested, reviewed, documented and
verified in the target environment.
