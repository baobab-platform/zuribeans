# ZuriBeans Go-Live v3.0 — critical-path current-head audit

**Audit timestamp:** 2026-11-30 16:5x SAST  
**Authority:** ZB-GOLIVE-MP-001 v3.0 implementation directive; v2.0 remains the accepted programme baseline pending formal v3.0 approval.  
**Scope:** Current-head companion PRs that materially affect the first coordinated delivery cycle. This is a bounded critical-path audit, not a claim that every open PR in every Baobab repository has been reviewed.  
**Acceptance rule:** D1 source merge, D2 native implementation, D3 connected development, D4 work-package acceptance and protected release acceptance remain separate. Passing component or CI workflows does not promote a capability automatically.

## Executive disposition

| Area | Current source / evidence | Disposition |
|---|---|---|
| ZuriBeans programme baseline | PR #174 merged as `15b622157909c6c106a57619f323aa6baab36e41` | Adopt v3.0 as the implementation directive; programme approval remains governed separately |
| ZuriBeans P0-A/B consumer | PR #176, head `4566245b8c1fd9b906b31f4cf6e231e98d2081a2` | Retain existing PR; fix exact-head formatting gate before merge |
| ZuriBeans evidence register | PR #183, head `4b77e442c28c7b84a9fc3c00e00a0794bf289bb5` | Continue as the register/audit documentation increment; keep draft until evidence is reconciled and CI passes |
| Trade DEV-07/11 vertical | PR #189, head `13a7c9e2929d4c7a9a1e5efa416ae5b1e81ec7f7` | Retain as the cohesive integration owner; repair RFQ/quotation CI failure and close genuine buyer-origin acceptance before merge |
| Infrastructure DEV-11 | PR #72, head `806204116bb78c02e95bd837dbcb0111db2f56aa` | Reuse its successful exact-head qualification; genuine buyer runtime remains held |
| IAM governed workload | PR #190, head `39ae4e4cea7aa3a8d761a93a425ad3e486db83a3` | Repair Go formatting and Go vet/test failures; do not infer connected People issuance from source tests |
| CP governed provider choice | PR #479, head `35f87444999d883b4264a1f9b7b310db33b09cc4` | Reuse the proposed dev-only maker/checker model only after exact-head CP CI and independent review |
| Shared purchase approval | PR #471, head `9a875354123b8f20ae286ed2df76e4573b2f6e6f` | Keep proposed; it is a schema/binding proposal, not an endpoint or completed atomic approval |
| Shared session-risk evidence | PR #473, head `fd8c34fa0414e508af3531c3e1d3381702125ac9` | Keep proposed until producer, CP and consumer runtime are implemented and qualified |
| Shared container evidence | PR #474, head `10e4091adacac1938d20b25642ad67fb8242f485` | Preserve strict scan and evidence semantics; no DEV-10 delegated authority or scan bypass |
| Shared CMS content listing | PR #478, head `d82ed456defb797eb7c3f002b055a22446a022b9` | Keep as Proposed ADR-SHARED-046; do not build a ZuriBeans/CMS private substitute |
| CMS estate delivery | PRs #70/#74 and security PR #73 | Reuse the existing confirmed-outbox and durable estate-receipt work, respecting its stacked merge order; it does not solve Insights collection listing |
| TMS | PR #32, head `dd830a5c716d0b7c374bc4f6d8fe39453e08d0fd` | Suitable scoped D1 domain increment; no persistence, authority, booking or dispatch claim |
| Payments | PR #51, head `06ab9bd9098c7fc2211de7157053db2b189a559f` | Suitable scoped D1 regression; no durable provider refund or settlement claim |

## Findings and required actions

### 1. ZuriBeans #176 — buyer identity/context consumer

The PR correctly separates Baobab IAM identity from the legacy Medusa customer session, keeps confidential credentials server-side, sends distinct human and workload evidence to Trade, treats Organisation/market as selection hints rather than authority, and keeps the buyer commit compatibility endpoint inert (404) until an accepted Trade operation contract exists. The 22 Shared contract blob pins and separate EA v2.3 governance pin are useful source provenance.

Exact-head CI run [46443028898](https://github.com/baobab-platform/zuribeans/actions/runs/46443028898) failed at `Check formatting`. The diagnostic lists six files:
- `src/app/api/buyer/workspace/resolve/route.test.ts`
- `src/app/api/buyer/workspace/resolve/route.ts`
- `src/components/buyer/identity-form.tsx`
- `src/components/buyer/identity-workspace.tsx`
- `src/lib/iam/buyer/workspace-session.ts`
- `tests/e2e/buyer-identity.spec.ts`

The deployable-image build passed on this head, so the earlier TypeScript `URLSearchParams.get` failure seen on the prior head is not the current image-build blocker. Security [46443029780](https://github.com/baobab-platform/zuribeans/actions/runs/46443029780), action pinning [46443029228](https://github.com/baobab-platform/zuribeans/actions/runs/46443029228), Codespaces contract [46443028931](https://github.com/baobab-platform/zuribeans/actions/runs/46443028931) and Store compatibility [46443029080](https://github.com/baobab-platform/zuribeans/actions/runs/46443029080) passed; Foundation [46443031171](https://github.com/baobab-platform/zuribeans/actions/runs/46443031171) was still in progress at audit time. The formatting failure blocks the later quality-gate sequence. Do not merge until the six files pass pinned Prettier and all required final-head workflows complete.

The prior measured client bundle was 803.3 KiB against the unchanged 800.0 KiB budget (run [46436307848](https://github.com/baobab-platform/zuribeans/actions/runs/46436307848)). The new head must produce a fresh measurement; do not carry forward a pass or failure as if it were current. No D2/D3/D4 or connected IAM/CP/Trade acceptance is established by this D1 consumer PR.

### 2. Trade #189 — native buyer transaction and outbox vertical

The current PR remains the appropriate cohesive owner for the tightly coupled Medusa Order Module transaction, buyer valuation/authority, spend/order/outbox composition, confirmed RabbitMQ publisher, event identity and ERP inbox handoff. Splitting these responsibilities into unrelated mainline PRs would risk losing the transaction and provenance invariants.

On exact head `13a7c9e2929d4c7a9a1e5efa416ae5b1e81ec7f7`, native Order Module transaction proof [46436959262](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959262), actual Medusa outbox → RabbitMQ → ERP PostgreSQL inbox [46436959382](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959382), Foundation [46436961672](https://github.com/baobab-platform/baobab-trade/actions/runs/46436961672), Security [46436960031](https://github.com/baobab-platform/baobab-trade/actions/runs/46436960031), Release Readiness [46436959808](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959808), and the recorded ADR conformance workflows passed. Main CI [46436959153](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959153) failed in `core-module-integration` at `DEV-07 RFQ and quotation kernel`; the dependent integration steps were skipped.

Beyond that CI defect, the PR's own acceptance statement retains material DEV-07/11 holds: genuine IAM/CP-authorised buyer checkout and non-draft order, same-XID seller/buyer/spend/outbox positive and negative proof, independent source-pinned RabbitMQ and ERP JVM consequences, full W3C trace/custody join, teardown, and owner-approved non-zero freight/duty/handling/insurance mapping. Do not merge or enable checkout until these development acceptance requirements are closed. Keep Decision 9 SHADOW and retain the synthetic-origin negative.

### 3. Infrastructure #72 — DEV-11 operational qualification

The exact-head run set at `806204116bb78c02e95bd837dbcb0111db2f56aa` completed successfully across 16 recorded workflows, including independent L4-OPS-01/estate custody, source routing/privacy, actual OTLP trace smoke, infrastructure CI, INT-02, INT-03, connected IAM/CP candidate and DEV-15. This is valuable reusable qualification evidence.

However, the specific run name `DEV-11 six-source exact preflight (genuine buyer runtime held)` explicitly preserves the buyer-origin hold. The independent custody harness and connected preflight are not a substitute for the real buyer-origin non-draft Medusa transaction. Continue to use #72 as the independent verifier/custody owner; do not claim DEV-11 end-to-end acceptance yet.

### 4. IAM #190 — governed development People workload

The exact-head CI [46144900032](https://github.com/baobab-platform/baobab-iam/actions/runs/46144900032) failed in `provider-contract` at `Enforce Go formatting across release source`. Foundation [46144900997](https://github.com/baobab-platform/baobab-iam/actions/runs/46144900997) failed in `foundation / runtime / go` at `Verify, vet and test Go modules`; the other listed Foundation runtime/security jobs passed. IAM N04–N06 INT-02, N08 operational hardening, Ory Foundation Live and secret scanning passed.

The PR is a narrowly scoped development provisioning capability and explicitly does not establish live workload issuance/revocation, employer/legal actor authority, statutory eligibility, or protected activation. Repair the Go source formatting and vet/test root cause on the current head, rerun all required workflows, and preserve the independent live issuance/readback and revocation holds.

### 5. Shared and CP contracts

- Shared #471 proposes a closed operation binding for `trade.purchase-approval.decide`. It registers no HTTP endpoint and does not prove atomic proof consumption or native order commit. Its schema tests are not an accepted approval runtime. Keep the binding proposed until Shared, CP, Trade, IAM and ZuriBeans agree on exact wire encoding and the PostgreSQL execution fence.
- Shared #473 proposes private session-risk request/response schemas. IAM producer, CP authority and connected consumer runtime remain outstanding.
- Shared #474 preserves strict Trivy finding enforcement, independent secret scanning and `SCAN_EVIDENCE_ONLY`. Its source-matrix checkout is blocked by baobab-dev HTTP 403; that is not permission to bypass DEV-10.
- Shared #478 proposes ADR-SHARED-046 and a context-bound read-only `content.entry.list` operation. It does not add a canonical capability, CP binding, IAM grant, CMS route or runtime. Keep the proposal separate from its future canonical contract implementation.
- CP #479 proposes development-only People provider choice with separate maker/checker and PostgreSQL compare-and-swap. It does not create employer/legal authority or a People provider certification. Require exact-head CP CI, independent review and revocation negatives before merge.

### 6. CMS, TMS and Payments

CMS #70/#74 are stacked: #74's durable per-estate receipt implementation is based on #70's confirmed broker/outbox branch and must retain that merge ordering and migration reconciliation. Its local PG17/RabbitMQ/signed HTTP receiver proof is not live CDN freshness or connected CP/IAM provider qualification. CMS #73's redirect/SSRF and transport-error redaction work is a separate security increment. None of these PRs provides the missing Insights article-list contract; Shared #478 must be accepted and implemented before the ZuriBeans CMS adapter can enumerate content.

TMS #32 is a pure-domain D1 correction that reconstructs route snapshots and refuses forged/extended/stale route objects before plan revision. Its exact-head TMS domain, Foundation and secret-scanning workflows pass. It does not persist, authorise, approve, book or dispatch transport.

Payments #51 adds a deterministic multi-partial-refund identity/idempotency regression. Its exact-head Foundation, secret scan, Rust CI, native PG17 and Payments D1 workflows pass. The test remains sandbox/component evidence; it does not establish durable PostgreSQL refund reservation, provider execution, settlement, webhook reconciliation or ERP posting.

## Programme sequencing decision

1. Keep #176 as the current ZuriBeans buyer identity/context D1 increment; repair its formatting gate and remeasure the client bundle before merge.
2. Keep #189 as the DEV-07 transaction vertical; repair the RFQ/quotation kernel CI failure and continue the genuine buyer-origin/ERP/trace acceptance work without inventing endpoint contracts.
3. Keep #72 as the independent DEV-11 verifier and evidence-custody owner; run it against the actual buyer-origin transaction when the real IAM/CP/Trade prerequisites are ready.
4. Complete the Shared #478 architecture decision before CMS/ZuriBeans implement collection listing; keep CMS #70/#74 delivery receipts separate from editorial read/list semantics.
5. Continue independent D1 work in TMS and Payments where exact-head checks pass; do not promote their bounded evidence into release capability.
6. Repair IAM #190 and CP #479 under their own authority and CI requirements; do not conflate People provider provisioning with buyer commercial authority.
7. Keep R0–R3 development parallel, but do not activate provider, market, legal-actor, payment, customs or protected infrastructure capabilities without their own governed acceptance.

**No production GO, protected staging GO, live payment movement, legal-actor activation, or full DEV-07/DEV-11 acceptance is claimed by this audit.**
