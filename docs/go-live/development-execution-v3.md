# ZuriBeans v3.0 development execution plan

**Target:** ZB-GOLIVE-MP-001 v3.0 (Proposed, 2026-11-29).
**Authority:** accepted Shared EA v2.3, accepted Shared ADRs/contracts and canonical domain-owner decisions.
**Status:** implementation sequencing and acceptance controls; not programme approval, a legal opinion, a provider qualification, a Gate D/E result or a release GO.

## 1. Delivery model

Develop the largest coherent business scope across R0–R3 in parallel using isolated real components and synthetic data. Release order remains governed; development order is not release order. A missing upstream dependency blocks only the affected proof or execution. It does not justify fabricating authority, activating a proposed contract or stopping unrelated safe source work.

| Boundary                     | Required evidence                                                                                                                                                                | Explicit exclusion                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| D1 — mergeable increment     | Accepted applicable contract, scoped implementation, targeted positive/negative tests, reproducible build, applicable security checks/reviews, migration/rollback where relevant | Whole capability, protected deployment, external certification |
| D2 — native implementation   | All applicable native requirements, real persistence and transaction behaviour                                                                                                   | Live external providers                                        |
| D3 — connected development   | Real components, disposable environment, synthetic actors/data, exact pins, independent durable readback, refusal/replay/teardown                                                | Production credentials or legal activation                     |
| D4 — work-package acceptance | Original Shared EA cases and evidence requirements                                                                                                                               | Production GO                                                  |
| S — protected staging        | Applicable EA Gate D, protected infrastructure, provider/security qualification                                                                                                  | Automatic production activation                                |
| P — production               | EA Gate E and release-specific legal/business/security/operations approval plus CP activation                                                                                    | Unrelated future release completion                            |

D1–D4 are local reporting labels only. Shared EA Gates A–E remain unchanged.

## 2. Parallel workstreams and sequencing

### P0-A — programme, identity and authority (ZB-G00–03)

- Reconcile accepted Shared contracts, EA v2.3 and exact immutable source pins before consuming them.
- Implement Organisation-first onboarding fixtures using CP-owned synthetic Organisation, Tenant and mandate records. Do not invent applicant tenant IDs or make the estate the authority for legal actors.
- Keep Principal, Tenant, LegalEntity, market, mandate, grant and provider identity distinct.
- At every consequential operation require current server-derived context and exact IAM audience/scope, current CP grant/binding, legal actor and approval as applicable.
- Exercise wrong audience, tenant, actor, stale/revoked authority and absent grant. Fail closed on unavailable authority.
- Protected credentials, physical assurance and actual legal verification remain later acceptance evidence, not reasons to defer inactive source work.

### P0-B — public, buyer, supplier and staff experience (ZB-G04–05)

- Complete the public, buyer, supplier and authorised staff route families, responsive navigation, BXS/Base UI pins, accessible error/unknown/withheld states and browser proof.
- Keep CMS/Payload as content authority. The ADR-0014 file projection is temporary; migrate through the accepted CMS delivery contract with canonicalContentId mapping, locale/publication parity, redirects, cache invalidation and provider certification.
- Preserve RSC-first BFF composition and private data cache boundaries. No browser-supplied market, tenant, legal actor or privilege is authoritative.
- Authentication is not KYB, buyer approval, supplier qualification or commercial authority. No staff surface may bypass owner APIs.

### P0-C — commercial and native financial spine (ZB-G06–08)

- Implement RFQ/quotation, governed cart and server valuation, native non-draft order, seller/buyer commitments, maker-checker approval and procurement.
- Trade must revalidate seller authority and buyer membership at the consequential native execution point. Bind approval to operation/resource/version, amount/currency/threshold and current CP decision; transaction changes invalidate approval.
- Prove atomic redemption/outcome or a governed failure-safe protocol. Keep high-value approval distinct from order placement unless canonical policy requires coupling.
- Persist the original event through the broker, native ERP and independent durable readback. Prove refusal, replay, idempotency, rollback and teardown.
- Implement inventory/title/lot, allocation, invoice, posting, refund, credit and reconciliation in disposable real engines. No speculative financial execution or frontend-owned ledger.

### P1-D — corridor, documentary and external provider workflows (ZB-G09–10)

- Implement effective-dated lane models, holds, partial/damaged shipments, document lifecycle, customs workflow and exception states against accepted owner contracts.
- Do not manufacture carrier events, customs approval, official document acceptance, tax determinations or bank movement.
- Keep sandbox payment and billing effects non-live. Payments owns movement/settlement; ERP owns accounting consequences; Subscriptions owns billing/metering semantics.
- Qualify each market, lane direction, product class and provider independently before protected or live use.

### P0/P1-E — integration, security and operations (ZB-G11–13)

- **P0 DEV-11 buyer-origin/custody critical path:** prepare Infrastructure #69 (connected identity and authority prerequisite) and Infrastructure #72 (operational qualification and independent evidence custody) in parallel. Carry accepted identity evidence into the operational run at compatible immutable pins. Trade, ERP, IAM, CP and ZuriBeans must provide their own native evidence; an HTTP BFF receipt is not genuine buyer-origin or eight-profile custody acceptance.
- **P1 DEV-12/13:** native PG17 migration/restore/replay and protected staging/production-entry evidence remain separate operational work packages. They must not be conflated with the P0 connected buyer-origin proof.

- Build disposable real-component journeys with synthetic identities and data, exact pins, independent receipts, negative cases, replay and teardown.
- Implement threat models, dependency/secret scanning, observability, correlation, SLOs, signed provenance/SBOM, migration, backup/restore, failure injection and runbooks now.
- Prepare protected staging infrastructure source in parallel. Protected account/roles, remote state, KMS, network, residency, provider qualification and signed promotion remain separate acceptance.
- Require explicit release/market/legal-actor/capability GO/NO-GO, business UAT, legal/security/operations approval and CP activation. Unknown or failed mandatory evidence is NO-GO for the affected scope only.

## 3. Cross-cutting engineering controls

- No proposed capability key in canonical/production calls; no local L4 IDs or parallel authority.
- No fake grants, dummy success, bypass switches, permissive fallback, public browser authority or secrets in Git.
- Use synthetic identities/data, isolated networks and disposable databases. Block outbound live payment, customs, carrier and messaging effects in development.
- Preserve tenant and market isolation, least privilege, SoD/maker-checker, replay/idempotency, monetary correctness, immutable audit and explicit compensation for partial sagas.
- Keep buyer pricing, account, cart and checkout data private and out of shared caches. Public/bootstrap content does not become frontend-owned authoring.
- Use exact source/contract/package pins and provenance. Apply supported Node 24+ and PG17 where qualified; maintain an explicit PG16 migration/rollback plan. Never delete old database volumes manually.
- Independent review remains mandatory where governing policy requires it. Green CI is necessary evidence where applicable, never architectural or protected acceptance by itself.

## 4. Work-package evidence template

Every PR and register update records:

1. ZB programme gates and original ZB-00..29 crosswalk references.
2. D1/D2/D3/D4 boundary claimed and why; never claim a higher boundary from lower-level evidence.
3. Accepted ADR/contract versions, exact dependency and source SHAs, package integrity and canonical L4 ID where applicable.
4. Positive, negative, wrong-tenant/actor/audience, stale/revoked, replay and failure-injection tests relevant to the operation.
5. Native persistence/transaction proof and independent readback where D2/D3 is claimed.
6. Data classification, privacy/tenant isolation, threat analysis, secrets and outbound-effect controls.
7. Migration, rollback, restore and compensation evidence where relevant.
8. Required reviewer, CI run/artifact, connected run ID, current blocker, owner, next action and external evidence expiry.
9. Explicit statement of what is not proven: provider, legal, protected staging, Gate D/E or production activation.

## 5. Release and activation policy

- R0: truthful public presence, accessible experience and controlled CMS publication/withdrawal.
- R1: one explicitly named qualified domestic market at a time, with verified buyer/seller actors, product eligibility, native Trade/ERP outcomes and applicable tax/settlement approval.
- R2: each corridor direction, product class, exporter/importer actor, carrier/customs/document/tax/FX/payment provider and effective date qualified independently.
- R3: each additional market/entity/intercompany flow independently authorised; corporate ownership never grants Principal access, seller entitlement or data sharing.
- Feature flags withhold unqualified capabilities. They never create legal authority, grants, provider readiness or activation.
- Production requires applicable EA Gate E, exact-release legal/business/security/operations approval, protected evidence, durable reconciled outcomes, rollback and CP activation.

## 6. Explicitly deferred

Do not add SCF lending, speculative alcohol trade, blockchain, global carrier coverage, active-active multi-region, robotics or an unbounded service mesh without a new approved decision. These do not block safe R0/R1 source work.
