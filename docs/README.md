# Onchain Finance --- Project Documentation

**Working title:** Onchain Finance\
**Status:** Active development — V0.1 technical proof / pre-MVP\
**Baseline date:** 19 December 2026\
**Target hackathon submission:** 15 January 2027, 23:59 UTC\
**Network:** BNB Smart Chain testnet for the hackathon

## Purpose

This documentation pack is the source of truth for product scope,
implementation phases, architecture, delivery status, quality gates, and
project decisions.

## Document map

  -----------------------------------------------------------------------
  File                                Purpose
  ----------------------------------- -----------------------------------
  `PRD.md`                            Product requirements, personas,
                                      complete feature catalogue,
                                      acceptance criteria, version
                                      allocation

  `ARCHITECTURE.md`                   System architecture, modules,
                                      integrations, data boundaries,
                                      deployment model

  `ROADMAP.md`                        Version plan, milestones,
                                      dependencies and release gates

  `IMPLEMENTATION_PLAN.md`            Sequential step-by-step build plan
                                      for the V0.5 MVP

  `TASK_TRACKER.md`                   Task-level status tracker and
                                      definition of done

  `SMART_CONTRACTS.md`                Contract responsibilities, state,
                                      events, security and interface
                                      requirements

  `PRIVACY_SECURITY.md`               Privacy claims, threat model,
                                      security controls and review
                                      checklist

  `TEST_PLAN.md`                      Test strategy, scenarios and
                                      release acceptance

  `API_AND_DATA.md`                   Frontend service boundaries, data
                                      entities and integration contracts

  `DECISIONS.md`                      Architecture decision records and
                                      unresolved decisions

  `RELEASE_CHECKLIST.md`              Hackathon submission and deployment
                                      checklist

  `CHANGELOG.md`                      Version history

  `CONTRIBUTING.md`                   Development workflow and repository
                                      conventions

  `PROJECT_STATUS.xlsx`               Filterable task tracker,
                                      milestones, risks and decision log

  `PRD.docx`                          Editable formatted PRD document
  -----------------------------------------------------------------------

## Version definitions

-   **V0.1 --- Technical proof:** integration spikes for AnomaPay and
    Zama, external wallet, BNB testnet and core contract proof.
-   **V0.5 --- Hackathon MVP:** working public payments, Anoma shielded
    payment, Zama FHE spending guard, payment requests/links/QR,
    activity and basic security.
-   **V1.0 --- Post-hackathon product release:** hardened wallet
    onboarding, expanded payment identity, scheduled payments, merchant
    capabilities, operational reliability and audit readiness.
-   **V2.0 --- Financial platform expansion:** lending, payroll,
    subscriptions, advanced business tools and additional networks.

Version allocation is a planning baseline, not a guarantee that a
feature is technically feasible. Features are only marked complete when
their acceptance criteria pass.

## Status vocabulary

-   `Not started`
-   `In progress`
-   `Blocked`
-   `In review`
-   `Done`
-   `Deferred`
-   `Out of scope`

Do not mark a task `Done` based only on a screen or mock. A feature is
done when its acceptance criteria, tests, documentation and relevant
deployment checks pass.

## How to use this pack

1.  Keep this pack in the project repository under `/docs`.
2.  Update `TASK_TRACKER.md` and `PROJECT_STATUS.xlsx` whenever work
    changes.
3.  Record material architectural changes in `DECISIONS.md`.
4.  Update the PRD when requirements or version scope change.
5.  Before each release, complete `RELEASE_CHECKLIST.md`.
6.  Never describe a privacy property as implemented until the
    underlying protocol behavior and leakage have been tested.
