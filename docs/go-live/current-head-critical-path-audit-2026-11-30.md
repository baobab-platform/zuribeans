# ZuriBeans Go-Live v3.0 — critical-path current-head audit

**Audit timestamp:** 2026-11-30 19:00 SAST  
**Authority:** ZB-GOLIVE-MP-001 v3.0 implementation directive; v2.0 remains the accepted programme baseline pending formal v3.0 approval.  
**Scope:** Current-head companion PRs that materially affect the first coordinated delivery cycle. This is a bounded critical-path audit, not a claim that every open PR in every Baobab repository has been reviewed.  
**Acceptance rule:** D1 source merge, D2 native implementation, D3 connected development, D4 work-package acceptance and protected release acceptance remain separate. Passing component or CI workflows does not promote a capability automatically.

## ZuriBeans supplier-ops attribution hardening — PR #185

The source audit found that the existing interim `/ops/suppliers` actions copied a browser-supplied `actor` form field into lifecycle, capability/certification verification, document-reference and ERP projection audit records. This was inconsistent with ADR-0011/0012's explicit statement that the shared `SUPPLIER_ADMIN_API_KEY` is not a staff identity.

New draft PR [#185](https://github.com/baobab-platform/zuribeans/pull/185) makes the audit marker server-owned:
- All supplier-ops writes now use `staff:ops`; no server action reads `actor` from form data.
- Visible and hidden actor fields are removed from the UI.
- The detail page explains that the marker is shared and non-personal.
- `docs/security/ops-staff-attribution.md` defines the boundary and the required IAM/CP successor.
- A unit regression test asserts that a submitted `alice-admin` value is ignored and the repository receives `staff:ops`.

The first PR head failed Prettier on the detail page; the follow-up commit corrected the disclosure and JSX indentation. Current head is `36eb0aff93f2ac4c2100274f099ec41871b56dad`; CI, Foundation, Security, Codespaces and Store compatibility runs were queued at the last check. Do not merge until final-head checks pass and independent review confirms the interim scope. This increment does not create per-person identity, assurance, entitlements or general staff authority.

## Existing ZuriBeans experience estate — reuse before extending

The current ZuriBeans main branch already contains substantial public, buyer, supplier and supplier-operations UI. This is not a greenfield frontend:

- **Public estate:** the accepted information architecture and route implementation cover Home, Products and product detail, Origins & Markets, Sourcing, Become a Supplier, Trade, Quality & Traceability, Insights, About, Contact, Help, login and registration. Public pages and their SEO/market-aware projections already exist; new work should address data/contract gaps and experience quality rather than recreate the route shell.
- **Buyer estate:** legacy `/account` remains a Medusa customer-session experience with multiple commercial sections explicitly blocked pending Trade contracts. The new `/buyer/workspace` IAM BFF path in #176 is a distinct D1 identity/context consumer. Neither Medusa customer login nor successful IAM sign-in is purchase authority.
- **Supplier estate:** `/supplier`, `/supplier/apply` and `/supplier/resubmit` already implement the application lifecycle and status/resubmission journey. Existing supplier persistence and staff-review/ERP handoff work should be reused.
- **Supplier staff operations:** `/ops/suppliers` and its detail/actions already provide a supplier review surface. Accepted ADR-0011/0012 explicitly describe the shared `SUPPLIER_ADMIN_API_KEY` as an interim gate, not a general staff identity. The prior server actions also accepted browser-controlled `actor` labels for audit writes; new PR #185 removes that spoofable input and records only the non-personal server-owned `staff:ops` marker. It does not create unique staff identity or wider operations authority.
- **Insights/CMS:** `/insights` consumes a provider abstraction, but main currently selects a repository-backed `FileInsightContentProvider`. The CMS collection-list contract is missing; do not represent the file projection as a completed CMS cutover.
- **Broader staff estate:** the current staff surface is supplier operations, not the complete procurement, inventory, logistics, finance, compliance and management consoles described in the programme. Those must be introduced as role-scoped projections of native engine authority, not a new ZuriBeans domain authority.

## Executive disposition

| Area | Current source / evidence | Disposition |
|---|---|---|
| ZuriBeans programme baseline | PR #174 merged as `15b622157909c6c106a57619f323aa6baab36e41` | Adopt v3.0 as the implementation directive; programme approval remains governed separately |
| ZuriBeans P0-A/B consumer | PR #176, head `d046c8bb5bf5a1cb96936d488aceadea5c719ba7` | Buyer shell overflow and unsupported Playwright 3xx mocks corrected; exact-head CI/Foundation/Security/Store/Codespaces workflows running or queued |
| ZuriBeans evidence register | PR #183, this open audit/documentation increment | Continue as the register/audit documentation increment; keep draft until evidence is reconciled and CI passes |
| ZuriBeans supplier-ops attribution | PR #185, head `04908430038122c8f24c848aadb8383f4984be84` | Six-file source/docs-only hardening; CI quality gates, E2E, image build, Security, Store compatibility and Codespaces pass; Foundation remaining jobs queued |
| Trade DEV-07/11 vertical | PR #189, head `221b64dc0c6311bba8c49582636cce1e556aaa86` | 77-step core integration and DEV-11 PG inbox/replay pass on prior head; latest negative tests prove unsupported non-zero charges fail closed; fresh exact-head CI queued; INT-05 remains held |
| Infrastructure DEV-11 | PR #72, head `806204116bb78c02e95bd837dbcb0111db2f56aa` | Reuse its successful exact-head qualification; genuine buyer runtime remains held |
| IAM governed workload | PR #190, head `ac030e53f14640aa0d5e05f64f943d351915c48a` | Go formatting/readback fixture and separate Kratos/Hydra endpoint wiring corrected; exact-head CI/Foundation/INT-02/Ory/N08 reruns queued |
| CP governed provider choice | PR #479, head `35f87444999d883b4264a1f9b7b310db33b09cc4` | Reuse the proposed dev-only maker/checker model only after exact-head CP CI and independent review |
| Shared purchase approval | PR #471, head `9a875354123b8f20ae286ed2df76e4573b2f6e6f` | Keep proposed; it is a schema/binding proposal, not an endpoint or completed atomic approval |
| Shared session-risk evidence | PR #473, head `fd8c34fa0414e508af3531c3e1d3381702125ac9` | Keep proposed until producer, CP and consumer runtime are implemented and qualified |
| Shared container evidence | PR #474, head `10e4091adacac1938d20b25642ad67fb8242f485` | Preserve strict scan and evidence semantics; no DEV-10 delegated authority or scan bypass |
| Shared CMS content listing | PR #478, head `d82ed456defb797eb7c3f002b055a22446a022b9` | Keep as Proposed ADR-SHARED-046; do not build a ZuriBeans/CMS private substitute |
| Trade Docs draft domain | PR #24 head `7f7c093aa03ea8615b85a45f4ea151b7efa54e76` and stacked PR #25 head `fcced87697b80a7ed9d0689893f92143695d9a11` | Reuse draft persistence/custody work; preserve stack order and no issuer/provider activation |
| Pulse issuer veto | Main `4433b6ab22a593dcafdf94ba96c1a966270cb622`; PR #63 head `447deea813d5f00a4e70807832407dddc4060092` based on older main `d58143f...` | Reconcile stale PR base; no exact-head workflow/status receipts found; reuse scaffold, do not claim production intelligence domains |
| ERP native finance integrity | Main `108ba81e5baca59b8a07729ec5c6a4f2befd63c4`; PR #132 head `41fa320b0dee2065861772b02ece62f8776dc5c3`, older base `ec86360...` | Keep draft/hold; reconcile against current main; exact-head ERP-A and DEV-11 fail on native MatchInv/replay cases |
| Regulations | Main `10516f9e4155bc771d0499227b5ccf4a20b28568` (REG-INGEST-02 #26); 34 ADRs, partial native runtime described in README | Adopt existing partial requirement/evidence/decision evaluator and PG17 acquisition work; no open native feature PR identified; exact-main workflow/status receipts unavailable |
| CMS estate delivery | PRs #70/#74 and security PR #73 | Reuse the existing confirmed-outbox and durable estate-receipt work, respecting its stacked merge order; it does not solve Insights collection listing |
| TMS | PR #32, head `dd830a5c716d0b7c374bc4f6d8fe39453e08d0fd` | Suitable scoped D1 domain increment; no persistence, authority, booking or dispatch claim |
| Payments | PR #51, head `06ab9bd9098c7fc2211de7157053db2b189a559f` | Suitable scoped D1 regression; no durable provider refund or settlement claim |
| Subscriptions | Main `345bf282ddfc6844d7421c58f3b735974a55b8ce`; open PRs #60/#61/#64/#65 are security, action/dependency and Codespaces maintenance | Reuse existing Java21/PG17 billing projection, CP authority reader, durable inbox/provider journal and Kill Bill REST adapter; commercial provider, event transport and Payments handoff remain disabled/unqualified |

## Findings and required actions

### 1. ZuriBeans #176 — buyer identity/context consumer

The PR correctly separates Baobab IAM identity from the legacy Medusa customer session, keeps confidential credentials server-side, sends distinct human and workload evidence to Trade, treats Organisation/market as selection hints rather than authority, and keeps the buyer commit compatibility endpoint inert (404). Trade #189 does contain a development/integration-gated `POST /store/b2b/buyer-commit` route, but Trade's own DEV-07 route-ownership document calls it an integration candidate and requires #189's hold to be lifted and merged before ZuriBeans consumes it. The BFF must also pin/validate the accepted request/response contract and qualify a genuine IAM/CP buyer positive with independent persisted readback; the 404 is correct until those conditions are met. The 22 Shared contract blob pins and separate EA v2.3 governance pin are useful source provenance.

Prior exact-head CI run [46443028898](https://github.com/baobab-platform/zuribeans/actions/runs/46443028898) failed at `Check formatting`. The diagnostic listed six files:
- `src/app/api/buyer/workspace/resolve/route.test.ts`
- `src/app/api/buyer/workspace/resolve/route.ts`
- `src/components/buyer/identity-form.tsx`
- `src/components/buyer/identity-workspace.tsx`
- `src/lib/iam/buyer/workspace-session.ts`
- `tests/e2e/buyer-identity.spec.ts`

The deployable-image build passed on the prior head, so the earlier TypeScript `URLSearchParams.get` failure is not the remaining issue. On head `2ba1350d7cc7d8861d6eaf8257b03ad3816c7ddf`, formatting passed and the deployable-image build passed, but one unit test asserted `SameSite=Strict` while the framework serializes `SameSite=strict`; 351 of 352 tests passed. The owner corrected the assertion on head `3c5d8e8c87617b446819266847ea326c0bdd4043`; fresh exact-head checks are queued. Do not merge until those checks pass.

The prior measured client bundle was 803.3 KiB against the unchanged 800.0 KiB budget (run [46436307848](https://github.com/baobab-platform/zuribeans/actions/runs/46436307848)). The new head must produce a fresh measurement; do not carry forward a pass or failure as if it were current. No D2/D3/D4 or connected IAM/CP/Trade acceptance is established by this D1 consumer PR.

### 2. Trade #189 — native buyer transaction and outbox vertical

The current PR remains the appropriate cohesive owner for the tightly coupled Medusa Order Module transaction, buyer valuation/authority, spend/order/outbox composition, confirmed RabbitMQ publisher, event identity and ERP inbox handoff. Splitting these responsibilities into unrelated mainline PRs would risk losing the transaction and provenance invariants.

On the prior exact head `13a7c9e2929d4c7a9a1e5efa416ae5b1e81ec7f7`, native Order Module transaction proof [46436959262](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959262), actual Medusa outbox → RabbitMQ → ERP PostgreSQL inbox [46436959382](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959382), Foundation [46436961672](https://github.com/baobab-platform/baobab-trade/actions/runs/46436961672), Security [46436960031](https://github.com/baobab-platform/baobab-trade/actions/runs/46436960031), Release Readiness [46436959808](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959808), and the recorded ADR conformance workflows passed. Main CI [46436959153](https://github.com/baobab-platform/baobab-trade/actions/runs/46436959153) failed in `core-module-integration` at `DEV-07 RFQ and quotation kernel`. Log inspection established the root cause was the removed Node 26 flag `--experimental-transform-types`, not a commercial-kernel assertion. Existing `commercial-lifecycle.ts` uses erasable TS syntax; package script now invokes `node --test` without the removed flag at new head `320e23a326001b5ad1c7affdddae1843e9caf70d`. Fresh CI, native Order Module and DEV-11 runs are queued; do not mark this resolved until they pass.

Beyond that CI defect, the PR's own acceptance statement retains material DEV-07/11 holds: genuine IAM/CP-authorised buyer checkout and non-draft order, same-XID seller/buyer/spend/outbox positive and negative proof, independent source-pinned RabbitMQ and ERP JVM consequences, full W3C trace/custody join, teardown, and owner-approved non-zero freight/duty/handling/insurance mapping. Do not merge or enable checkout until these development acceptance requirements are closed. Keep Decision 9 SHADOW and retain the synthetic-origin negative.

### 3. Infrastructure #72 — DEV-11 operational qualification

The exact-head run set at `806204116bb78c02e95bd837dbcb0111db2f56aa` completed successfully across 16 recorded workflows, including independent L4-OPS-01/estate custody, source routing/privacy, actual OTLP trace smoke, infrastructure CI, INT-02, INT-03, connected IAM/CP candidate and DEV-15. This is valuable reusable qualification evidence.

However, the specific run name `DEV-11 six-source exact preflight (genuine buyer runtime held)` explicitly preserves the buyer-origin hold. The independent custody harness and connected preflight are not a substitute for the real buyer-origin non-draft Medusa transaction. Continue to use #72 as the independent verifier/custody owner; do not claim DEV-11 end-to-end acceptance yet.

### 4. IAM #190 — governed development People workload

The original exact-head CI [46144900032](https://github.com/baobab-platform/baobab-iam/actions/runs/46144900032) failed because gofmt required constant alignment and a blank line in `cmd/provision-people-dev/main.go`. Foundation [46144900997](https://github.com/baobab-platform/baobab-iam/actions/runs/46144900997) failed because the fresh-workload httptest fixture rejected the adapter's expected cleanup `PUT` and incorrectly asserted only two reads; the production adapter was correctly attempting fail-closed cleanup after issuer readback mismatch. Those CI/test defects were corrected, then a separate high-severity review finding was identified: the CLI populated both KratosAdminURL and HydraAdminURL from `ORY_HYDRA_ADMIN_URL`. Current head `ac030e53f14640aa0d5e05f64f943d351915c48a` now requires `ORY_KRATOS_ADMIN_URL` and `ORY_HYDRA_ADMIN_URL` independently, validates each as an explicit loopback HTTP endpoint, rejects same-port aliases (including localhost/127.0.0.1), passes the values to their correct clients, and adds command-level plus package-internal regression tests. The previous corrected-head CI [46447282352](https://github.com/baobab-platform/baobab-iam/actions/runs/46447282352), Foundation [46447284204](https://github.com/baobab-platform/baobab-iam/actions/runs/46447284204), INT-02 [46447283139](https://github.com/baobab-platform/baobab-iam/actions/runs/46447283139), Ory [46447282586](https://github.com/baobab-platform/baobab-iam/actions/runs/46447282586), N08 [46447282439](https://github.com/baobab-platform/baobab-iam/actions/runs/46447282439) and secret scanning [46447284429](https://github.com/baobab-platform/baobab-iam/actions/runs/46447284429) all passed on pre-endpoint-correction head `1d1e8373d08f440b59d99bba26ef47d915e51745`; fresh exact-head CI/Foundation/INT-02/Ory/N08/secret-scan runs are queued for `ac030e53f14640aa0d5e05f64f943d351915c48a`. Do not carry forward the historical passes as final-head acceptance.

The PR is a narrowly scoped development provisioning capability and explicitly does not establish live workload issuance/revocation, employer/legal actor authority, statutory eligibility, or protected activation. Repair the Go source formatting and vet/test root cause on the current head, rerun all required workflows, and preserve the independent live issuance/readback and revocation holds.

### 5. Shared and CP contracts

- Shared #471 (head `9a875354123b8f20ae286ed2df76e4573b2f6e6f`) proposes a closed operation binding for `trade.purchase-approval.decide`. CI/Foundation/Codespaces pass, but DEV-10 environment/private-consumer workflow fails. It registers no HTTP endpoint and does not prove atomic proof consumption or native order commit. Keep it proposed until Shared, CP, Trade, IAM and ZuriBeans agree on exact wire encoding and the PostgreSQL execution fence.
- Shared #473 (head `fd8c34fa0414e508af3531c3e1d3381702125ac9`) proposes private session-risk request/response schemas. CI/Foundation/Codespaces pass, but DEV-10 environment/private-consumer workflow fails; IAM producer, CP authority and connected consumer runtime remain outstanding.
- Shared #474 (head `10e4091adacac1938d20b25642ad67fb8242f485`) preserves strict Trivy finding enforcement, independent secret scanning and `SCAN_EVIDENCE_ONLY`. CI/Foundation/static/Codespaces pass, but DEV-10 environment/private-consumer workflow fails. Its source-matrix checkout is blocked by baobab-dev HTTP 403; that is not permission to bypass DEV-10.
- Shared #478 proposes ADR-SHARED-046 and a context-bound read-only `content.entry.list` operation. It does not add a canonical capability, CP binding, IAM grant, CMS route or runtime. Keep the proposal separate from its future canonical contract implementation.
- CP #479 proposes development-only People provider choice with separate maker/checker and PostgreSQL compare-and-swap. It does not create employer/legal authority or a People provider certification. Require exact-head CP CI, independent review and revocation negatives before merge.
- Shared issue [#479](https://github.com/baobab-platform/shared/issues/479) tracks versioned ERP charge-line semantics; Shared issue [#480](https://github.com/baobab-platform/shared/issues/480) tracks the canonical BFF-facing Trade buyer-commit contract. Neither is an accepted contract yet.

### 6. CMS and TMS

CMS #70/#74 are stacked: #74's durable per-estate receipt implementation is based on #70's confirmed broker/outbox branch and must retain that merge ordering and migration reconciliation. Its local PG17/RabbitMQ/signed HTTP receiver proof is not live CDN freshness or connected CP/IAM provider qualification. CMS #73's redirect/SSRF and transport-error redaction work is a separate security increment. None of these PRs provides the missing Insights article-list contract; Shared #478 must be accepted and implemented before the ZuriBeans CMS adapter can enumerate content.

TMS #32 is a pure-domain D1 correction that reconstructs route snapshots and refuses forged/extended/stale route objects before plan revision. Its exact-head TMS domain, Foundation and secret-scanning workflows pass. It does not persist, authorise, approve, book or dispatch transport.

### 7. Payments and Subscriptions

Payments #51 is a test-only increment adding deterministic multi-partial-refund identity/idempotency coverage to the sandbox service; its exact-head Foundation, secret scan, Rust CI, native PG17 and Payments D1 workflows pass. Separately, Payments main already contains and wires a native development/integration API path: PostgreSQL 17 journal/reservations, IAM/CP authority checks, a bounded HyperSwitch transport, and native refund/capture execution behind the development/integration activation policy. This is not protected staging/production activation or merchant certification. Real PSP/webhook signature and bank-statement evidence, settlement reconciliation and native ERP financial posting remain outstanding. Trade's existing Medusa payment-bridge currently owns local orchestration/status models and must be reconciled to Payments authority; this P1 integration is tracked in Trade issue [#255](https://github.com/baobab-platform/baobab-trade/issues/255).

Subscriptions is also not greenfield. SUB-00/01 [PR #53](https://github.com/baobab-platform/baobab-subscriptions/pull/53) merged at `597bff4c86cdbf27b4bb85be359a0cf44eac75cd`, providing the Java 21/PostgreSQL billing projection, CP current-authority reader, durable inboxes, provider journal and Kill Bill REST adapter. The next SUB-02 authenticated outbox publisher, transport ACK, replay/quarantine and operational evidence is already tracked in [issue #54](https://github.com/baobab-platform/baobab-subscriptions/issues/54). Commercial readiness remains BLOCKED: the bounded worker is observation-only and financial dispatch is hard-disabled. The open PR inventory (#60/#61/#64/#65) contains dependency/security/Codespaces maintenance, not a new billing-domain implementation. Reuse the existing engine and advance issue #54; do not create a second billing engine.

### 8. Trade Docs, Regulations, Pulse and ERP

- **Trade Docs #24** is a PostgreSQL 17 draft-only persistence increment with opaque IDs, append-only version/artifact/relationship guards, tenant/lineage constraints and direct-SQL negative tests. Its five exact-head workflows passed. The PR explicitly does not qualify HYB-03, custody, IAM/CP issuer mandate, an issuer/provider, outbox or Customs API. It is a candidate D1 foundation subject to independent code review and migration/rollback review.
- **Trade Docs #25** is stacked on #24, adds Shared v2 draft-domain modelling and private S3-compatible custody machinery, and its four recorded exact-head workflows passed. Its own body explicitly withholds live S3/KMS/Object Lock, malware scanner, restricted DB role, CP/IAM mandate, issued-document and protected provider qualification. Do not merge #25 to main ahead of #24 or treat fake-S3 SDK tests as provider qualification. PR #26 remains stacked on security PR #22; PR #23 is candidate-only capability intent, not an active provider.
- **Pulse #63** proposes a resource-boundary current-issuer-status check after JWT signature verification, with fail-closed negatives. It remains an open draft/hold; no current-head workflow run or combined status receipt was returned for its head, and its base predates current main. Pulse main at `4433b6ab22a593dcafdf94ba96c1a966270cb622` is still explicitly a scaffold: domain/application services, Haystack boundary, reference research pipeline, minimal canonical EvidenceSet PostgreSQL schema and Qdrant projection exist, but no production FX, commodity or trade-statistics intelligence domain is implemented. The real Hydra observer credential, CP context, same unexpired JWT revocation test, native owner run and Payments consumer proof remain outstanding. IAM N03 companion mechanics must be rechecked against current IAM heads rather than relying on the old PR description.
- **ERP #132** has passing Foundation, Security, action-pinning, native-finance PostgreSQL and Java21 compatibility workflows, but exact-head CI and connected DEV-11 fail. Its base is stale relative to current ERP main `108ba81e5baca59b8a07729ec5c6a4f2befd63c4`, so it must be reconciled before further acceptance. ERP-A fails S04b because native iDempiere MatchInv remains Posted='E' despite four balanced Fact_Acct rows, two costs and four derived attributions; S07 also fails because the destructive repost refusal is not demonstrated. The real Hydra/CP/RabbitMQ/iDempiere path fails on the same S04b. Do not delete committed Fact_Acct, force Posted='Y', or weaken the append-only history invariant. The accepted corrective/reversal operation boundary must be resolved before native invoice-match acceptance.
- **Regulations** is not a greenfield engine. Current main at `10516f9e4155bc771d0499227b5ccf4a20b28568` includes the merged REG-INGEST-02 acquisition increment (#26); its README records ADR-REG-0001–0034, executable domain/source/context guards, deterministic reference evaluation, R-CAP-01/02/04/05/06/07/08/09 partial implementations, FastAPI routes, PostgreSQL 17 persistence/RLS/outbox and a production-shaped OPA decision evaluator. Canonical capabilities remain PARTIAL and runtime activation is explicitly held pending signed OPA bundle trust, production workload authentication, CP context-validation identity/allocation, durable requirement-authority adapter, capability-resolution proof and event transport. The open-PR inventory has no native Regulations feature PR, only maintenance/Codespaces work. No current-main workflow runs or combined status receipts were returned. Reuse the partial engine and implement only the outstanding accepted requirements after reading the current ADRs; do not build a second rule engine or infer production qualification from README/source presence.

## Programme sequencing decision

1. Keep #176 as the current ZuriBeans buyer identity/context D1 increment; repair its six-file formatting gate and remeasure the client bundle before merge.
2. Continue #185 as a separate staff-ops attribution hardening D1 increment; verify the action-level anti-spoof regression and final-head checks.
3. Keep #189 as the DEV-07 transaction vertical; the Node 26 test-runner flag has been corrected, so re-run the exact-head kernel and connected workflows. Continue genuine buyer-origin/ERP/trace acceptance without inventing endpoint contracts.
4. Keep #72 as the independent DEV-11 verifier and evidence-custody owner; run it against the actual buyer-origin transaction when the real IAM/CP/Trade prerequisites are ready.
5. Complete the Shared #478 architecture decision before CMS/ZuriBeans implement collection listing; keep CMS #70/#74 delivery receipts separate from editorial read/list semantics.
6. Continue independent D1 work in TMS and Payments where exact-head checks pass; do not promote their bounded evidence into release capability.
7. Repair IAM #190 and CP #479 under their own authority and CI requirements; do not conflate People provider provisioning with buyer commercial authority.
8. Keep R0–R3 development parallel. Reuse existing public/supplier/staff route implementations; plan the IAM/CP staff-identity successor separately.
9. Keep Trade Docs #24/#25 in their documented stack; reuse Regulations' partial mainline engine; requalify Pulse #63 against current IAM; repair ERP #132's genuine MatchInv/replay failures without weakening ledger integrity.
10. Do not activate provider, market, legal-actor, payment, customs or protected infrastructure capabilities without their own governed acceptance.

**No production GO, protected staging GO, live payment movement, legal-actor activation, or full DEV-07/DEV-11 acceptance is claimed by this audit.**
