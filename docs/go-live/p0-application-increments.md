# P0 application increment — buyer identity and experience boundary

**Scope:** ZB-GOLIVE-MP-001 v3.0 P0-A/P0-B consumer-side source increment and P0-C refusal control.  
**Target boundary:** D1 only. This is not D2 native acceptance, D3 connected evidence, D4 work-package acceptance, Shared EA Gate D/E, protected staging or production activation.

## Exact Shared contract pins

Shared contract source snapshot: `baobab-platform/shared@21bb6787b4f01e2553cda7d0c2ec49a7848dff15`. This is the Shared #472 evidence-register reconciliation commit, not the EA v2.3 adoption decision. The accepted normative EA v2.3 plan is independently pinned at `docs/architecture/EA-implementation-plan-v2.3-2026-10-20.md` blob `8e86d9252e9ac54bab9c30cc90ac147222510183`.

| Contract                           | Path                                                                          | Blob SHA                                   |
| ---------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------ |
| CP organisation-first context v2   | `contracts/control-plane/v2/context-resolution.schema.json`                   | `a69ff8a04458126baaba5c3138ad54dffed5554f` |
| CP platform context v2             | `contracts/control-plane/v2/platform-context.schema.json`                     | `4ae55dc1e44f4190b71d9db0f4cb3302074f652e` |
| IAM buyer handoff v1.1             | `contracts/identity/v1/buyer-identity-handoff.schema.json`                    | `87563713e5a992a0953e52f10c1b8209553eda1a` |
| Trade B2B OpenAPI v1               | `contracts/trade/v1/openapi.yaml`                                             | `16204e9f6985fccfdbe7d7d478d12ee999e44cd6` |
| Trade buyer-context v1             | `contracts/trade/v1/buyer-context.schema.json`                                | `eb4ba538a3a86f132a8e10ffe7e7a21cbe98175b` |
| Trade seller order authority v2    | `contracts/trade/v2/order-authority.schema.json`                              | `8c0b356dda542d6707b61bb66afe41f452085a85` |
| Trade buyer execution context v2   | `contracts/trade/v2/buyer-execution-context.schema.json`                      | `61f9a38cb0fd5c73033e44f3507995435ff36c75` |
| Trade buyer authority receipt v2   | `contracts/trade/v2/buyer-authority-receipt.schema.json`                      | `c734fda5f1bf57964431f4ae5c1c91ff6d850924` |
| Trade order operation catalogue v2 | `contracts/trade/v2/order-operations.yaml`                                    | `585bf8b6dbd6b09e4a5e91b450dfcaa984a6fed0` |
| RFQ v1                             | `contracts/rfq/v1/domain.schema.json`                                         | `5c6566e60d639aa770f4ac6ed066c11c2d746cc0` |
| Quotation v1                       | `contracts/quotation/v1/domain.schema.json`                                   | `541bbda9e8c0efc1a15f78d5765cd9e10b4e46ab` |
| Procurement v1                     | `contracts/procurement/v1/domain.schema.json`                                 | `ca8bfffdf462f438989eeeacf3e815226a4dc935` |
| Legal-entity registry              | `contracts/legal-entity/registry.yaml`                                        | `ca8d1bdd0dc69b8954bfff4d5c7c31895f4148e7` |
| Development environment v1         | `contracts/development-environment/schema.yaml`                               | `d167972c023e6d367a61835b86a78122b7f4a95a` |
| Supplier onboarding domain v1      | `contracts/supplier-onboarding/v1/domain.schema.json`                         | `4d7596a53160c3cec3a86527f74c073aeb402703` |
| Supplier onboarding AsyncAPI v1    | `contracts/supplier-onboarding/v1/asyncapi.yaml`                              | `b5f99b953ea7b0db04eb5bfe05cbd070bec6f0d4` |
| Supplier KYB evidence event v1     | `contracts/supplier-onboarding/v1/supplier-kyb-evidence-recorded.schema.json` | `fe6560039b52ab247bb574ad9c8fac7139ef9e70` |
| Supplier KYB decision event v1     | `contracts/supplier-onboarding/v1/supplier-kyb-decision-recorded.schema.json` | `82b4e5811e95425f09cb379d3a3aa8c7aa16fdcc` |
| Buyer Organisation domain v1       | `contracts/buyer-organisation/v1/domain.schema.json`                          | `3d79c118d849ce3bc1610e940fadf365efacf6f5` |
| Buyer Organisation AsyncAPI v1     | `contracts/buyer-organisation/v1/asyncapi.yaml`                               | `31135411ee43a5719f63be255e53875692c00408` |
| Buyer application request v1       | `contracts/buyer-organisation/v1/buyer-application-request.schema.json`       | `b901a9f3a52d57d59f413e34fc79fe532265f5ab` |
| Buyer membership request v1        | `contracts/buyer-organisation/v1/buyer-membership-request.schema.json`        | `99fa420444fbf1509f9966465848e161e47a7caa` |

`contracts.lock.yaml` records a 40-character Git blob SHA for all 22 consumed contract files and a separate governance pin for the accepted EA v2.3 plan. The source paths and blob SHAs were read at the immutable Shared commit above. The lock is a reviewed-source pin only; it does not certify any provider, grant, route or runtime.

## P0-A — identity and authority consumer slice

- Added an explicit Baobab Identity sign-in entry to the buyer login route. This is the buyer-side identity/context consumer slice, not the complete CP Organisation-first onboarding work package. It uses the existing confidential OIDC BFF; it does not upgrade or reuse the Medusa customer JWT.
- Successful BFF login now lands on a separate buyer identity workspace, not the Medusa account dashboard.
- The workspace obtains only the token-free BFF session summary, then submits an Organisation and country as non-authoritative selection metadata to the server-only `/api/buyer/context` handler.
- Trade receives separate human subject evidence and BFF workload caller evidence. IAM introspection must identify the exact contract actor types (`human` and `workload`). The BFF preflights compact JWS shape and the Shared 16–8192 character subject-token bound before sending the handoff. This is not signature verification: Trade is the canonical verifier for both signatures, issuers, audiences, actor types and the `client_id === human azp` binding. The exact Trade runtime enforcement has not been connected or independently evidenced here; that remains a hard D3 hold, not a claim inferred from regex or introspection.
- Trade's short-lived response is reduced to a display summary. No Principal, token, CP context or raw decision is exposed to the browser. The UI explicitly states that context resolution is not purchasing authority.
- CP/Trade remain responsible for canonical Principal, Organisation attestation, Tenant, membership, current Market and every consequential business decision.

## P0-B — buyer experience slice

- Added a separate buyer workspace for platform identity and current context resolution, with loading, signed-out, retryable-unavailable, ready, success and generic refusal states. It expires the session/context summaries, removes stale context on selector changes, aborts and ignores superseded requests, and provides CSRF-bound logout. This is not completion of all public, supplier, staff or CMS/Payload routes in P0-B.
- The existing Medusa login remains available for its legacy commerce session. It is not represented as platform identity and the new workspace does not depend on it.
- This increment does not claim completion of the CMS/Payload publication/withdrawal integration, supplier/staff application surfaces, complete buyer RFQ/quotation UI, or protected browser acceptance. CMS still lacks a qualified estate delivery binding/provider in this repository's lock.

## P0-C — deliberate refusal pending the canonical operation contract

The pinned Trade v1 OpenAPI exposes buyer-context, RFQ and quotation operations. It does not define an estate-facing order-commit or purchase-approval HTTP operation. The current Trade implementation confirms the boundary:

- `src/baobab/orders/order-authority-enforcement.ts` is a seller-side PEP: it resolves a CP seller OrderAuthority decision for the seller binding and records an `OrderAuthorityReceipt`.
- `src/baobab/orders/trade-a-entry-points.ts` wires that seller PEP to cart completion and draft finalisation. It does not consume a buyer authority receipt.
- `src/baobab/b2b/buyer-authority.ts` resolves a short-lived `TradeBuyerExecutionContext` for `trade.buyer-context.resolve`; it does not authorise or commit a purchase.
- `src/baobab/b2b/buyer-operation-policy.ts` is a pure evaluator for roles, market/site grants, budgets, spend limits and approvals. Its own contract says ALLOW is only one input alongside assurance, buyer context, seller decision and a native fence.
- `src/modules/b2b/models/purchase-approval.ts` persists approval records, but the existence of that model does not establish atomic approval redemption at order commit.

Shared trade/v2 defines internal seller authority, buyer execution context and durable receipt/consumption evidence; those schemas are not an HTTP route contract or proof that the buyer PEP is wired to the native persistence transaction.

### Trade owner source verification (not connected-runtime evidence)

The current Trade source was inspected and pinned at `baobab-platform/baobab-trade@ad4655f56bf6e54e073137003789e765b1a8fca9`:

| Trade source                               | Blob SHA                                   | Verified responsibility                                                                                                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/api/store/b2b/buyer-context/route.ts` | `be36465c27a81002becf5859829084e928e48a19` | Accepts the BFF workload bearer and human subject token in the request body; invokes the native buyer-context resolver; returns a context only on ALLOW and a closed decision otherwise                                                   |
| `src/baobab/auth/buyer-access-token.ts`    | `e9352d83d578e1f11682d1b638c251d72cc92b49` | Verifies human JWS signature/issuer/Trade audience, `trade:buy`, `actor_type=human` and an allowlisted `azp`; separately verifies workload JWS, issuer/audience, `trade:buyer-handoff`, `actor_type=workload` and allowlisted `client_id` |
| `src/baobab/b2b/buyer-authority.ts`        | `2b93cad4c33efb72260191072c4bb609eb73a812` | Calls both verifiers and explicitly requires human `authorisedParty === caller.clientId` and the same issuer before CP principal/context resolution                                                                                       |
| `tests/b2b-buyer-context-route.test.ts`    | `3e4037cb38345090fb4038071ff680faab4bd8ff` | Source-level route request/refusal boundary tests                                                                                                                                                                                         |
| `tests/buyer-access-token.test.ts`         | `35f81a89c56f8bee8fecdffdb17a13e514a401b9` | Source-level human/workload token verification tests                                                                                                                                                                                      |
| `tests/buyer-authority.test.ts`            | `e06a58545975771378e4f4683e3aeafb7f79a6e1` | Source-level identity/CP authority composition tests                                                                                                                                                                                      |

This verifies that the reviewed Trade source implements the canonical signature and BFF-client binding checks; it does **not** prove that a deployed Trade image has this source, that the endpoint is enabled/configured, or that IAM/CP connectivity and current owner data work. The source route checks the compact-JWS shape and 8192-character maximum but does not explicitly mirror Shared v1.1's 16-character minimum; the ZuriBeans BFF now enforces that minimum before forwarding. Track exact schema parity with the Trade owner. D3 remains on hold until the deployed image/source SHA, issuer and authorised-party configuration, CP bindings, actual endpoint requests and independently retained evidence are verified.

### IAM actor-type source verification (introspection response remains a connected hold)

The current IAM token-profile source was inspected at `baobab-platform/baobab-iam@e1f2a3b4553282f02a3660e228bb700f8619762d`:

| IAM source                                         | Blob SHA                                   | Verified responsibility                                           |
| -------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `config/scopes/actor-type-human.json`              | `52c9e9ed90745b5cb944f13b7f19143bd2e381c1` | Maps the literal `actor_type=human` claim into access tokens      |
| `config/scopes/actor-type-workload.json`           | `5b9783172671fb2dba6b744f1774d268326a2ee2` | Maps the literal `actor_type=workload` claim into access tokens   |
| `internal/provider/ory/token_profile_hook.go`      | `9592775ff8c922555281b9c66f114744b29c4128` | Issues governed token-profile claims in the access-token response |
| `internal/provider/ory/token_profile_hook_test.go` | `15e07c77a8e5f2d2d645a738c1620daabdb5c95d` | Tests token-profile claim issuance                                |

These source pins establish the issuer's configured **access-token claim** profile. They do not establish that the deployed RFC 7662 introspection response exposes `actor_type` at the top level in the exact shape the ZuriBeans BFF parser currently requires. No connected, sanitised IAM introspection response or live BFF-to-IAM test is claimed. The consumer therefore remains fail-closed: if that field is absent or differently shaped, it denies the handoff. Do not fall back to an ID token, provider-local group/role claim or unverified `ext` field. Before enabling the BFF in a connected environment, the IAM owner must confirm the RFC 7662 response contract and provide an independently reproducible test fixture/receipt for both human and workload actor types.

Accordingly, the speculative BFF buyer-commit adapter and its positive mock tests have been removed. The compatibility route `/api/buyer/commit` now returns 404 unconditionally with zero session-store, credential or network effects; local environment flags cannot enable an undocumented Store API. Do not enable it until Trade publishes and accepts the complete endpoint/request/response/error/idempotency contract, implements the native buyer and seller decision checks plus atomic receipt/reservation consumption at the persistence commit point, and supplies independent real-PostgreSQL negative evidence (wrong tenant/Organisation/actor, stale membership/approval, changed transaction digest, replay, duplicate consumption, seller-binding refusal, CP unavailable, rollback and readback). This PR does not invent that contract or claim P0-C native completion.

## Independent negative-test evidence added

- Wrong human `actor_type` is refused before Trade.
- Wrong BFF workload `actor_type` is refused before Trade.
- Opaque/non-JWS human or workload tokens are refused before Trade; subject-token shape/length cases below 16 and above 8192 characters and an oversized workload JWS are also refused before Trade.
- Existing handoff cases continue to reject wrong audience, wrong subject/client, inactive token, mixed scopes, mismatched Organisation/correlation, expired/overlong context and duplicate/unknown roles.
- UI tests prove browser input contains no Tenant, Principal or roles, upstream denial details are not reflected, expired summaries disappear on browser resume, and pending results cannot repopulate a changed Organisation selection.
- Server tests distinguish revoked/inactive sessions (401) from transient IAM/Trade upstream failures (503) without reflecting upstream details.
- Playwright browser tests exercise a synthetic external-provider redirect/callback document, SameSite=Strict session-cookie continuity into the workspace and context request, separate legacy `/account` routing, and generic Trade refusal. The provider and Trade are intercepted; these tests are browser-boundary evidence, not connected IAM/Trade qualification.
- Buyer commit is unavailable regardless of development flags until its route contract exists.

All tests are authored as deterministic source-level tests. They are not evidence of a connected IAM/CP/Trade runtime, native database commit fences, independent ERP readback or production authority.
