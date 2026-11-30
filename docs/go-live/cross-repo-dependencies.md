# ZuriBeans v2.0 — cross-repository dependency and drift audit

**Source:** Shared EA v2.3 accepted 2026-10-20 and its cross-repository audit; Nabhold v2.0; ZuriBeans ADR-0001..0014 and original plan. This is a bounded documentary/candidate-source audit, **not** current CI, external certification or a line-by-line 20-repo audit.

| Repository             | Required dependency / current risk                                                                  | Next acceptance                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `shared`               | EA v2.3, normative v2.2 L4 IDs, ADR-040/041; canonical contract and catalogue convergence, ENG/BXS  | Exact published packages, contracts and L4 receipts             |
| `baobab-cp`            | Organisation-first Tenant, market, independent legal-actor relationship and current grant/binding   | Governed application/mandates and protected actor-context       |
| `baobab-iam`           | Kratos/Hydra native and Keycloak federation; protected C4 path separate from synthetic INT-02/03    | Real audience, revocation, step-up and workload receipts        |
| `baobab-trade`         | Medusa native order/seller-authority at every consequence point; not just cart/API                  | Persisted guarded positive/denied/replay cases                  |
| `baobab-erp`           | iDempiere posting veto, supplier/stock title, journal and finance; PG17 operator migration separate | Native JVM+DB evidence and financial reconciliation             |
| `baobab-cms`           | Payload owns insights editorial lifecycle, provider partial and published/preview path              | Canonical content binding, cutover, withdrawal and cache parity |
| `baobab-tms`           | Foundation and accepted limited transport ADR; proposed provider semantics                          | Qualified real quote/booking/transport lifecycle                |
| `baobab-trade-docs`    | Real issuer/service/runtime and evidence gap                                                        | Versioned independent authoritative issuance                    |
| `baobab-regulations`   | Effective-dated policy/requirements partial                                                         | Jurisdiction sourced/expert approved evaluation                 |
| `baobab-payments`      | PSP/merchant D2, movement/settlement authority independent of ERP                                   | Bank/provider-qualified money movements and reversal            |
| `baobab-subscriptions` | Current ProductSubscription, metering and billing/tax/ERP event split                               | Qualified per-Tenant entitlement and reconciliation             |
| `baobab-pulse`         | Evidence/research only, no AI-generated statutory truth                                             | Provenance-backed optional R3 integration                       |
| `infrastructure`       | Synthetic INT-02/03 paths not equal ZuriBeans protected staging; AWS account/roles/KMS absent       | Distinct connected protected receipts and restore               |
| `baobab-dev`           | Approved Foundation, Nodes/PG compatibility, GHCR private package access                            | Version/digest lock, licence & compatibility proof              |
| `nabhold`              | Independent corporate relationship and authorised oversight, not required R1 corporate completion   | Independently verified relationship/grants only                 |
| `thamani`              | Autonomous sibling; B2B logistics pivot cannot determine ZuriBeans business model                   | No shared shadow source of truth                                |
| `baobab-scf`           | Proposed finance feasibility not active licensed banking                                            | Defer unless separate lawful sponsored decision                 |

Keep scope strictly B2B; ZuriBeans does not adopt Thamani's logistics-first estate nor its changing B2C/B2B release contract. Legal/corridor products are qualified in both countries independently. No assumption that corporate ownership grants seller or portfolio-reporting authority. Do not treat the list as exhaustive infrastructure/service discovery; update it after source-head and runtime audits.


## 30 November current dependency decisions and blockers

The following are current cross-repository dependencies discovered during the v3.0 implementation audit. They supplement, and do not rewrite, the historical ownership map above.

| Dependency | Current implementation / evidence | Required next action |
|---|---|---|
| Shared → ZuriBeans/Trade buyer commit | [Shared #480](https://github.com/baobab-platform/shared/issues/480) tracks the canonical BFF-facing contract for the existing Trade buyer-commit route. ZuriBeans PR #176 deliberately leaves its buyer commit compatibility endpoint fail-closed (404). | Accept a versioned contract for workload caller, human subject, CP context, operation authority, spend/approval binding, idempotency and refusal semantics before ZuriBeans consumes the route. |
| Shared → Trade/ERP charge lines | [Shared #479](https://github.com/baobab-platform/shared/issues/479) tracks a versioned ERP order-consequence contract for freight, duty/import, handling, insurance, service and refundable-deposit lines. Current ERP v1 is closed and must not be widened locally. | Approve the ADR/versioning decision, exact monetary semantics, source provenance, zero/exempt cases and native ERP mapping. Trade currently fails closed for unsupported non-zero components. |
| Shared companion PRs | [#471](https://github.com/baobab-platform/shared/pull/471), [#473](https://github.com/baobab-platform/shared/pull/473) and [#474](https://github.com/baobab-platform/shared/pull/474) remain open proposals/security evidence; their DEV-10 environment/private-consumer workflows fail despite other checks passing. | Do not consume proposed approval/session-risk semantics as accepted contracts; resolve DEV-10 and complete owner review/merge first. |
| Trade → ERP native order consumer | [ERP #169](https://github.com/baobab-platform/baobab-erp/issues/169) tracks the real iDempiere JVM consumer for the original Trade order event. Trade PR #189 proves a PostgreSQL inbox/replay path, but this is not native iDempiere financial posting. | Implement the ERP-owned durable inbox and native business/financial transaction, with independent persisted-state readback, replay and reconciliation. |
| Trade → Payments | [Trade #255](https://github.com/baobab-platform/baobab-trade/issues/255) tracks reconciliation of the existing Medusa payment-bridge with canonical Payments authority. | Preserve Medusa commerce models as projection; Payments owns authorisation, capture, refund, provider outcomes and settlement. Integrate exact Shared payments/v1 contracts and dev authority. |
| Subscriptions → event transport | [Subscriptions #54](https://github.com/baobab-platform/baobab-subscriptions/issues/54) is the existing SUB-02 next step after merged PR #53. | Implement authenticated outbox publication, transport ACK, replay/quarantine and operational evidence; keep commercial dispatch blocked. |
| IAM → CP → Trade | IAM PR #190 now separates Kratos and Hydra admin endpoints; its prior head passed CI/INT-02/Ory/Foundation, but those passes predate the endpoint correction. | Complete exact-head reruns and current CP Principal/context/mandate/revocation integration; do not infer buyer operation authority from authentication. |
| Infrastructure → DEV-11 | Infrastructure #69 closed unmerged; [#72](https://github.com/baobab-platform/infrastructure/pull/72) is the current successor with 16 passing workflows. L4-OPS-01, genuine buyer-origin execution and the actual eight-owner join remain blocked. | Join original IAM/CP/ZuriBeans/Trade/ERP events with independent custody, trace, replay and teardown evidence. |
| Infrastructure → DEV-10 | [Infrastructure #77](https://github.com/baobab-platform/infrastructure/pull/77) restores Codespaces on baobab-dev v1.4.4; Infrastructure CI passes but its Foundation capability-resolution gate fails. | Do not treat v1.4.4 as an approved baseline. Use only a policy-verified image or minimal repository-native development environments. |
| CMS → public estate | Shared #478 remains a proposed content-listing/delivery capability; the current public estate still lacks a qualified Payload cutover/withdrawal/cache path. | Accept the canonical content contract, then implement CMS delivery and publication lifecycle. |

