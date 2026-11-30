# ZuriBeans go-live execution register

**Last bounded source/document reconciliation:** 2026-11-30.
**Accepted programme baseline:** v2.0 (unchanged pending formal v3.0 approval).
**Implementation target:** ZB-GOLIVE-MP-001 v3.0 (Proposed, 2026-11-29).
**Protected staging / production activation:** NOT DEMONSTRATED by this register.
**Evidence rule:** source presence is recorded separately from native behaviour, connected-development receipts, provider qualification, legal authority and activation. No status is inferred from another repository's tests or from documentation alone.

## Current source and governance posture

| Work package       | Current evidence-backed posture                                                                                                                                             | D1/D2/D3/D4 boundary                                                    | Immediate action                                                                                                                                                                    | Accountable owners                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| DEV-00 / ZB-G00    | v3.0 masterplan and original-gate crosswalk exist; v3.0 remains proposed                                                                                                    | Documentation is not programme approval or gate acceptance              | Obtain programme approval through the authorised governance process; keep unresolved semantic ownership explicit                                                                    | ZuriBeans, Shared                              |
| DEV-01 / ZB-G11    | Shared disposable integration lifecycle is an accepted scoped pattern; no ZuriBeans-specific connected receipt is asserted here                                             | Reuse pattern only; no ZuriBeans D3/D4 claim                            | Pin exact reusable lifecycle source and create ZuriBeans isolated synthetic fixtures                                                                                                | Infrastructure, ZuriBeans                      |
| DEV-02 / ZB-G01    | Organisation-first CP model is specified by governing plan; actual ZA/UG actor evidence and ZuriBeans CP decision are not evidenced here                                    | Source design may proceed; no legal-actor or onboarding acceptance      | Implement CP-owned synthetic Organisation/Tenant/mandate fixtures; keep real legal verification external                                                                            | CP, IAM, Legal                                 |
| DEV-03 / ZB-G03    | Confidential IAM BFF and buyer-commit source exist (src/lib/iam/buyer/commit.ts, src/app/api/buyer/commit/route.ts); source existence is not connected authority proof      | Candidate D1 source; D2/D3/D4 not established by this register          | Reconcile exact IAM/CP/Trade contracts and pins; test current issuer, workload credential, audience, tenant/actor, grant, revocation and native execution veto                      | IAM, CP, Trade, ZuriBeans                      |
| DEV-04 / ZB-G11    | Reusable synthetic integration patterns are dependencies, not ZuriBeans passes                                                                                              | No ZuriBeans D3/D4 claim                                                | Add positive, refusal, stale/revoked, replay, correlation and teardown receipts for each real component join                                                                        | Infrastructure, domain owners                  |
| DEV-05 / ZB-G04    | CMS/BFF patterns exist elsewhere in the estate; this register does not assert ZuriBeans CMS cutover                                                                         | Source integration and protected publication are separate               | Verify exact CMS delivery contract, canonical content mapping, locale/publication parity, withdrawal and cache invalidation                                                         | CMS, ZuriBeans                                 |
| DEV-06 / ZB-G04    | Headless client patterns are reusable; no current ZuriBeans browser acceptance is claimed                                                                                   | D1 tests do not establish protected deployment                          | Complete route, keyboard, mobile, screen-reader, error/withheld-state and performance proof                                                                                         | ZuriBeans                                      |
| DEV-07 / ZB-G05–08 | P0-A buyer identity/context is a D1 consumer slice only; native P0-C buyer commit, approval binding and Trade transaction spine remain absent                               | D1 per increment; D2 only with native persistence and transaction proof | Prioritise RFQ/quotation, native buyer/seller decision, atomic approval redemption and ERP/documentary joins; no purchase journey until Trade publishes its canonical operation     | Trade, ERP, ZuriBeans                          |
| DEV-08 / ZB-G09    | P0-B is a buyer workspace slice only; public, supplier and staff journeys, CMS/Payload provider qualification and TMS/Trade Docs/Regulations remain partial                 | Source workflow can proceed; no carrier/customs qualification           | Implement public/supplier/staff routes and lane, hold, document and exception workflows against accepted contracts; keep live authority withheld                                    | TMS, Trade Docs, Regulations                   |
| DEV-09 / ZB-G10    | P0-C native commercial execution and ERP/Payments/Subscriptions accounting, refunds, credit and replay remain unimplemented; no live settlement is accepted                 | Sandbox/provider tests do not prove live settlement                     | Implement native accounting, refunds, credit, reconciliation and CP INTERNAL eligibility/revocation; prohibit live money effects                                                    | ERP, Payments, Subscriptions, CP               |
| DEV-10 / ZB-G12    | Shared source-matrix access returned HTTP 403 and the 26 November risk acceptance expired; P0-A/B connected IAM/CP/Trade proof is not established                           | A policy-permitted local alternative supports D1 source work only       | Restore trusted tooling access or document a policy-permitted pinned alternative with compatibility and provenance; no access-policy bypass                                         | Infrastructure, baobab-dev                     |
| DEV-11 / ZB-G07    | Genuine buyer origin and independent eight-profile custody join remain unproven; Infrastructure identity and operational evidence are P0 dependencies                       | HTTP success is not native buyer-origin evidence                        | Prepare Infrastructure #69 and #72 in parallel; join original Trade/ERP/IAM/CP/ZuriBeans events through broker and independent durable readback; prove refusal, replay and teardown | Infrastructure, Trade, ERP, IAM, CP, ZuriBeans |
| DEV-12 / ZB-G12    | Native PG17 migration, rollback, restore and replay are unaudited in this register                                                                                          | Migration source is not restore acceptance                              | Audit migration chain, forward/rollback compatibility, backup restore and replay against disposable PG17                                                                            | ERP, Infrastructure                            |
| DEV-13 / ZB-G12–13 | Protected staging/production entry is unaudited; no protected account/role/KMS evidence asserted                                                                            | D3 is not S or P                                                        | Prepare infrastructure source; require separate protected credentials, signed promotion, network, KMS, residency and recovery proof                                                 | Infrastructure, Security                       |
| DEV-14 / ZB-G03    | P0-A buyer consumer does not complete CP-owned Organisation-first onboarding, canonical Principal/Tenant, membership or mandate fixtures; engine onboarding remains partial | No blanket CP entitlement acceptance                                    | Complete private entitlement and rollback against exact CP contracts and current grants                                                                                             | CP, IAM, Infrastructure                        |
| DEV-15 / ZB-G10–12 | P0-B public/supplier/staff and CMS/provider qualification remain incomplete; P0-C payment/subscription native consequences, legal and replay remain partial                 | No provider or statutory acceptance                                     | Implement provenance, native consequences and refusal/replay; keep live provider effects disabled                                                                                   | Pulse, Payments, ERP                           |

## Shared EA-DEV source and evidence baseline

The canonical cross-owner status is the [Shared #472 evidence-reconciliation PR](https://github.com/baobab-platform/shared/pull/472), reviewed at `afac560d6c63fd7d47b557a2134d4dc1e76a6415f` and merged as `21bb6787b4f01e2553cda7d0c2ec49a7848dff15`. Use the [immutable Markdown register](https://github.com/baobab-platform/shared/blob/21bb6787b4f01e2553cda7d0c2ec49a7848dff15/docs/architecture/ea-dev-implementation-register.md) and [machine-readable register](https://github.com/baobab-platform/shared/blob/21bb6787b4f01e2553cda7d0c2ec49a7848dff15/docs/architecture/ea-dev-implementation-register.json), not a ZuriBeans-local paraphrase, as the source for cross-owner status. Its observation is 28 November 2026. The source merge reconciles evidence; it is not itself the EA v2.3 adoption decision and does not create new runtime receipts.

| Shared package | Shared register posture at 28 Nov 2026 | Historical evidence / exact reference                                                                                                                                                                                      | ZuriBeans interpretation                                                                    |
| -------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| DEV-00–04      | Accepted scoped development            | Original package observations and receipts remain in the [immutable register](https://github.com/baobab-platform/shared/blob/21bb6787b4f01e2553cda7d0c2ec49a7848dff15/docs/architecture/ea-dev-implementation-register.md) | Reusable accepted patterns only; no ZuriBeans-specific connected pass is implied            |
| DEV-05         | Accepted scoped development            | 14 unchanged NAB-03 development cases PASS; original and failed candidate history retained; observed 26 Oct                                                                                                                | Reuse CMS/BFF patterns only; no ZuriBeans CMS/provider qualification                        |
| DEV-06         | Accepted scoped development            | Run [40280112921](https://github.com/baobab-platform/infrastructure/actions/runs/40280112921): 18 engineering cases and 21 component checks PASS with original source/merge/tree provenance and teardown; observed 26 Oct  | Reusable headless-client pattern only; no ZuriBeans browser acceptance                      |
| DEV-07–11      | Partial                                | See exact owner sources below; genuine buyer-origin and independent cross-owner custody remain open                                                                                                                        | Do not infer native ZuriBeans commercial acceptance from Trade or Infrastructure components |
| DEV-12–13      | Not assessed / not audited             | No native PG17 migration/restore or protected-entry acceptance in the Shared register                                                                                                                                      | Remain unaudited locally                                                                    |
| DEV-14–15      | Partial                                | Infrastructure #64 and owner fixes have scoped receipts: Pulse 20 PASS; Payments 18 PASS / 5 BLOCKED; image/Codespaces, legal/mandate and native event-replay gaps remain                                                  | Reusable onboarding/consumer patterns only; no ZuriBeans acceptance                         |

### P0 cross-owner dependencies and historical blockers

- **DEV-07 / Trade:** Trade #189 was observed at `1c10376ca2c3ffb4106b31f64859bdeaa7d22d99`; scoped native Order Module and outbox/broker/ERP-inbox checks passed in [run 45947990346](https://github.com/baobab-platform/baobab-trade/actions/runs/45947990346) and [run 45947990369](https://github.com/baobab-platform/baobab-trade/actions/runs/45947990369). This did not prove genuine governed non-draft buyer origin or the independent BFF-to-ERP trace. Shared #471 is a proposed purchase-approval binding, not an accepted completion. Trade #242 at `a8838448607985df90175374dc61cefdd8bc5195` passed scoped PostgreSQL 17 approval-row revision/stale-transition/rollback checks in [run 46090025438](https://github.com/baobab-platform/baobab-trade/actions/runs/46090025438/job/140808534856); the decision handler, server-owned valuation/threshold, current CP decision, atomic IAM proof redemption and physical WebAuthn evidence remain outstanding.
- **IAM dependency:** IAM #151 merged at `2a94319da735330818dd0ad904fb3a56a646204d` for development scope. IAM #152 head `7ad0c3759757c344f374440c2146cab28207b26c` passed its exact-head CI but remained open for separate consumer acceptance. [IAM #151](https://github.com/baobab-platform/baobab-iam/pull/151) · [IAM #152](https://github.com/baobab-platform/baobab-iam/pull/152).
- **DEV-10 tooling:** the Shared #472 source-matrix checkout received HTTP 403 when accessing baobab-dev in [run 46088201754](https://github.com/baobab-platform/shared/actions/runs/46088201754). The historical development-only risk acceptance expired at `2026-11-26T00:00:00Z`; no renewal was verified. Do not bypass access controls or reuse the expired risk decision. Hosted Codespaces, private-package access, heterogeneous consumers and fleet rollback remain unqualified.
- **DEV-11 is a P0 dependency, not merely a later P1 integration task:** [Infrastructure #69](https://github.com/baobab-platform/infrastructure/pull/69) owns the connected identity/authority prerequisite; [Infrastructure #72](https://github.com/baobab-platform/infrastructure/pull/72) owns operational qualification and independent evidence custody. Prepare both in parallel, carrying accepted identity evidence into the operational run at compatible immutable pins. The historical connected BFF [run 46092399583](https://github.com/baobab-platform/infrastructure/actions/runs/46092399583) verified six W3C/native-log HTTP observations, CSRF and missing-session denial, archive/receipt hashes and teardown. It remained HTTP-scope evidence only: genuine non-draft Medusa buyer origin and the independent eight-profile custody join remained BLOCKED. Infrastructure #69/#72 being open is not a reason to stop unrelated D1 source work; it is a blocker for this specific connected proof.

Shared historical runtime dates and original receipts remain unchanged. The Shared register states observations older than seven days are stale; source reconciliation or a new local commit does not refresh those receipts. Local ZuriBeans rows above are work-planning observations and must not upgrade, downgrade or replace Shared package assessments.


## 30 November 2026 — current source reconciliation

This dated snapshot supplements the historical observations above; it does not rewrite or refresh prior Shared EA evidence. The v2.0 accepted baseline and v3.0 proposed implementation target remain unchanged.

### ZuriBeans buyer identity/context — PR #176

- Head: `b91f8cb8570ccd7e358a7495f459739ff706613b`; base: `464d25db413a4505ac0c8fe72b6c73ac4a17b89f`.
- The apt-free Playwright browser installation from merged PR #184 is now in the branch. Chromium, Firefox and WebKit launched successfully in the previous exact-head run.
- The latest exact-head CI run is in progress after correcting the diagnostic script formatting and removing deleted source paths from the bounded formatter readback.
- The performance-budget step has not yet produced a new chunk inventory. Do not change client dependencies or relax the 800 KiB budget until the inventory is available.

### New TMS implementation — PR #32

- Head: `dd830a5c716d0b7c374bc4f6d8fe39453e08d0fd`.
- TMS PLAN-01 Canonical Transport Domain, Foundation Repository Gates and secret scanning all pass on this exact head.
- Ready for independent review. This D1 increment validates and reconstructs route snapshots before a plan revision; it does not authenticate, persist, approve, book or dispatch transport.

### Payments partial-refund regression — PR #51

- Head: `e87ff942db9006afd0630cd0eb68b509c755a384`.
- Rust CI, native PG17 and Payments D1 pass; Foundation failed on pre-existing Rust dependency and runtime-image findings, not on the new regression.
- The PR remains draft pending the separate security remediation below and a re-run against the updated main. Its scope is synthetic sandbox/component behaviour only.

### Payments dependency/runtime remediation — PR #42

- Head: `f8dbc312ba0dc27623da0ea41064b9b216b3bc05`.
- Consolidates the mutually blocking RustSec and distroless runtime findings: `url` 2.5.9, compatible `form_urlencoded` 1.2.3, `tokio` 1.54.1, the existing Cargo group updates and the verified distroless digest.
- Rust CI, native PG17, Foundation, Payments D1 and settlement workflows are running. The standalone distroless PR #41 is held as superseded until this combined change passes.

### Shared content-listing architecture proposal — PR #478

- Proposed ADR-SHARED-046 defines the missing context-bound `content.entry.list` contract needed by ZuriBeans Insights. It deliberately does not add a capability to the canonical catalogue or create a CP binding, IAM grant or CMS runtime.
- Foundation and Codespaces checks pass. The Shared DEV-10 source-matrix job failed because GitHub returns 403 for the disabled `baobab-dev` repository. This is an external repository-availability blocker; no access restriction is bypassed.
- The accepted v2.3 governance test was updated to keep Proposed ADRs outside the historical accepted-decision audit while still requiring a unique Proposed index entry. CI is re-running on the correction.

### Existing P0 connected work

- Trade #189 remains open and not mergeable (`dirty`) at head `59f7891bb210d24293238028e343a4eac5bbbc18`; it must be reconciled with current Trade main before further merge consideration. Trade #242 remains draft on the #189 feature-branch lineage.
- Infrastructure #69 and #72 have green exact-head workflow sets, but both are based on `a3e85794ee58266088efa846b34f58a92b996e45` while Infrastructure main has advanced to `c9fb6ef6eaca3de1b84677335c25675f43e946ad`. Reconcile before merge. Their source/preflight checks do not qualify the genuine buyer-origin runtime, which remains held.

### CMS-backed Insights dependency

- Shared content/v1 currently defines only single-entry `content.entry.resolve`.
- CMS `payload-source.ts` exposes `home`, `navigation`, `footer`, `site-settings` and `group-profile`, not an Insights collection listing.
- ZuriBeans ADR-0014 requires market-filtered published article listing, slug resolution, visible category listing and safe sitemap enumeration. The current contract/provider cannot satisfy that interface.
- Hold the CMS cutover until Shared accepts the collection-list contract and CMS implements its source/taxonomy schema. Do not fake collection results with guessed single-entry reads or create a second editorial authority.

### Merged CI correction

- ZuriBeans PR #184 merged as `464d25db413a4505ac0c8fe72b6c73ac4a17b89f`. It removed apt package mutation from the Playwright browser-install step while retaining exact browser-version checks and actual Chromium/Firefox/WebKit launch verification.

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
