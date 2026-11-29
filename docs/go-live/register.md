# ZuriBeans go-live execution register

**Last bounded source/document reconciliation:** 2026-11-29.
**Accepted programme baseline:** v2.0 (unchanged pending formal v3.0 approval).
**Implementation target:** ZB-GOLIVE-MP-001 v3.0 (Proposed, 2026-11-29).
**Protected staging / production activation:** NOT DEMONSTRATED by this register.
**Evidence rule:** source presence is recorded separately from native behaviour, connected-development receipts, provider qualification, legal authority and activation. No status is inferred from another repository's tests or from documentation alone.

## Current source and governance posture

| Work package | Current evidence-backed posture | D1/D2/D3/D4 boundary | Immediate action | Accountable owners |
| --- | --- | --- | --- | --- |
| DEV-00 / ZB-G00 | v3.0 masterplan and original-gate crosswalk exist; v3.0 remains proposed | Documentation is not programme approval or gate acceptance | Obtain programme approval through the authorised governance process; keep unresolved semantic ownership explicit | ZuriBeans, Shared |
| DEV-01 / ZB-G11 | Shared disposable integration lifecycle is an accepted scoped pattern; no ZuriBeans-specific connected receipt is asserted here | Reuse pattern only; no ZuriBeans D3/D4 claim | Pin exact reusable lifecycle source and create ZuriBeans isolated synthetic fixtures | Infrastructure, ZuriBeans |
| DEV-02 / ZB-G01 | Organisation-first CP model is specified by governing plan; actual ZA/UG actor evidence and ZuriBeans CP decision are not evidenced here | Source design may proceed; no legal-actor or onboarding acceptance | Implement CP-owned synthetic Organisation/Tenant/mandate fixtures; keep real legal verification external | CP, IAM, Legal |
| DEV-03 / ZB-G03 | Confidential IAM BFF and buyer-commit source exist (src/lib/iam/buyer/commit.ts, src/app/api/buyer/commit/route.ts); source existence is not connected authority proof | Candidate D1 source; D2/D3/D4 not established by this register | Reconcile exact IAM/CP/Trade contracts and pins; test current issuer, workload credential, audience, tenant/actor, grant, revocation and native execution veto | IAM, CP, Trade, ZuriBeans |
| DEV-04 / ZB-G11 | Reusable synthetic integration patterns are dependencies, not ZuriBeans passes | No ZuriBeans D3/D4 claim | Add positive, refusal, stale/revoked, replay, correlation and teardown receipts for each real component join | Infrastructure, domain owners |
| DEV-05 / ZB-G04 | CMS/BFF patterns exist elsewhere in the estate; this register does not assert ZuriBeans CMS cutover | Source integration and protected publication are separate | Verify exact CMS delivery contract, canonical content mapping, locale/publication parity, withdrawal and cache invalidation | CMS, ZuriBeans |
| DEV-06 / ZB-G04 | Headless client patterns are reusable; no current ZuriBeans browser acceptance is claimed | D1 tests do not establish protected deployment | Complete route, keyboard, mobile, screen-reader, error/withheld-state and performance proof | ZuriBeans |
| DEV-07 / ZB-G05–08 | Existing buyer/supplier and trade-facing source requires a fresh contract-to-code audit; no blanket native acceptance | D1 per increment; D2 only with native persistence and transaction proof | Prioritise RFQ/quotation, buyer commitment, procurement, approval binding, ERP/documentary joins; do not enable unsupported journeys | Trade, ERP, ZuriBeans |
| DEV-08 / ZB-G09 | TMS, Trade Docs and Regulations remain external owner/provider dependencies | Source workflow can proceed; no carrier/customs qualification | Implement lane, hold, document and exception workflows against accepted contracts; keep live authority withheld | TMS, Trade Docs, Regulations |
| DEV-09 / ZB-G10 | ERP/Payments/Subscriptions native, legal and replay gaps are not closed by frontend code | Sandbox/provider tests do not prove live settlement | Implement native accounting, refunds, credit, reconciliation and CP INTERNAL eligibility/revocation; prohibit live money effects | ERP, Payments, Subscriptions, CP |
| DEV-10 / ZB-G12 | Tooling/access qualification is a separate dependency; no access-policy bypass is permitted | Approved local alternative can support D1 only | Restore trusted tooling access or document a policy-permitted pinned alternative with compatibility and provenance evidence | Infrastructure, baobab-dev |
| DEV-11 / ZB-G07 | Genuine buyer origin and independent eight-profile custody join remain to be proven | HTTP success is not native buyer-origin evidence | Trace original event through the broker, native ERP and independent durable readback; prove refusal, replay and teardown | Trade, ERP, IAM, CP |
| DEV-12 / ZB-G12 | Native PG17 migration, rollback, restore and replay are unaudited in this register | Migration source is not restore acceptance | Audit migration chain, forward/rollback compatibility, backup restore and replay against disposable PG17 | ERP, Infrastructure |
| DEV-13 / ZB-G12–13 | Protected staging/production entry is unaudited; no protected account/role/KMS evidence asserted | D3 is not S or P | Prepare infrastructure source; require separate protected credentials, signed promotion, network, KMS, residency and recovery proof | Infrastructure, Security |
| DEV-14 / ZB-G03 | Reusable engine onboarding, private entitlement and rollback are partial | No blanket CP entitlement acceptance | Complete private entitlement and rollback against exact CP contracts and current grants | CP, IAM, Infrastructure |
| DEV-15 / ZB-G10–12 | Pulse/Payments native, legal and replay gaps remain partial | No provider or statutory acceptance | Implement provenance, native consequences and refusal/replay; keep live provider effects disabled | Pulse, Payments, ERP |

## Delivery controls

1. Every PR records applicable ZB gates, D1/D2/D3/D4 boundary, accepted ADR/contract versions, exact source SHA, tests and negative cases, isolation/privacy impact, migration/rollback, blocker, next action and required independent reviewer.
2. Small independently useful increments may merge at D1 when their applicable contracts, tests, security checks and reviews are satisfied. Do not wait for unrelated programme completion.
3. D2 requires all applicable native requirements plus real persistence and transaction behaviour. A mock or HTTP-only response cannot establish D2.
4. D3 requires real components in a disposable environment, synthetic actors/data, exact source pins, independent durable readback, refusal/replay and teardown. It does not establish protected staging or provider certification.
5. D4 requires original Shared EA scenarios and their evidence. Shared Gates A–E remain authoritative; D1–D4 do not replace them.
6. At 72 hours from PR creation, triage scope, blocker, next action and accountable owner; split or supersede oversized work without losing evidence.
7. No fake grants, dummy success, bypass switches, live provider effects, invented capability keys or local L4 IDs. Deny by default when authority is unavailable.
8. Keep source implementation moving in parallel. Missing legal/provider/protected dependencies block only the affected proof or activation, not unrelated safe development.
9. Do not record a gate as passed from this register. Update each row only with exact PR/commit, test/run artifact, reviewer, provider/legal evidence validity and rollback receipt.

## Release posture

R0 public-presence work may proceed independently with truthful claims and CMS publication/withdrawal controls. R1 is assessed separately for each named domestic market and legal actor. R2 is assessed per lane direction, product class, provider and effective date. R3 grants no automatic group or parent-level authority. All protected staging and production decisions remain separate, explicit and release-specific.
