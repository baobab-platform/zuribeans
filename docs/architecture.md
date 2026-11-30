# Architecture

Zuribeans is a customer-facing B2B digital estate. It owns presentation, branding,
navigation, content composition and buying journeys. Baobab Trade owns commerce.

## Runtime flow

Customer requests reach Next.js. Server Components call application-level functions in
src/lib/medusa; that adapter calls Medusa's Store API with the storefront publishable
key. Components never call Medusa directly. ERP and Pulse are not browser dependencies.

## Data behaviour

| Data                    | Rendering and cache rule                                                          |
| ----------------------- | --------------------------------------------------------------------------------- |
| Marketing content       | Static/server rendered                                                            |
| Public catalogue        | Server rendered; revalidation may be added after catalogue volatility is measured |
| Availability            | Dynamic or short-lived                                                            |
| Buyer pricing           | Authenticated, private and never placed in a shared cache                         |
| Cart, account, checkout | Dynamic and private                                                               |

## B2B capability ownership

Medusa-native products, customers, customer groups, sales channels, price lists, carts and
orders must be used first. Company hierarchies, quotation workflows, saved lists, purchasing
approval and credit terms require accepted Trade contracts before frontend implementation.
ERP documents normally flow through Trade rather than direct browser-to-ERP calls. The
existence of an estate route or BFF adapter does not establish the corresponding Trade
operation's authority or native acceptance.

## Market context

Zuribeans supports Uganda and South Africa from the outset (see
docs/adr/0004-market-context-resolution.md). src/proxy.ts resolves one active market per
request — an explicit ?market= query param, then the visitor's zb_market cookie, then the
deployment's configured default (NEXT_PUBLIC_DEFAULT_MARKET) — and exposes it to Server
Components via src/lib/market/request.ts. The resolved market's countryCode is passed to
Medusa's Store API as pricing context (country_code); nothing about a market is ever
hardcoded into a component. src/lib/market/markets.ts mirrors the exact candidate
marketKey values Trade already bootstraps (zuribeans_ug, zuribeans_za) rather than inventing a
parallel identifier. These are presentation/pricing selectors, not legal-actor, tenant,
entitlement or privilege assertions; Control Plane remains authoritative for actual market
records and context.

## Buyer identity and consequential operations

The accepted [ADR 0005](adr/0005-buyer-session-storage.md) Medusa customer session remains available for the legacy customer-facing catalogue, cart and account flows that use it. Its JWT is held in a secure, httpOnly, SameSite=lax cookie and is not exposed to client-side JavaScript. It proves a Medusa customer session only; it does not establish a canonical Principal, Tenant, buyer Organisation, membership, seller mandate or purchasing authority. This does not impose IAM authentication on anonymous public pages or every legacy customer operation.

[ADR 0015](adr/0015-iam-confidential-bff.md) is **Proposed**, not an accepted platform-wide identity contract. It describes an estate-local confidential IAM BFF candidate whose login/callback/session flow holds tokens server-side, checks issuer/nonce and current introspection, and returns only a minimal session summary. The BFF creates no identity, does not resolve CP context and does not grant buyer authority. The buyer identity workspace added as a separate consumer path is an implementation candidate under that Proposed ADR; it does not replace the legacy Medusa login/account journey or establish connected IAM acceptance. CP and Trade remain authoritative for canonical Principal/context and buyer membership/operation authority respectively.

A successful sign-in is not KYB, buyer approval, supplier qualification, seller authority, credit approval or permission to trade. A platform-protected B2B operation requiring buyer identity or authority must not proceed on a Medusa customer token alone. It must revalidate current IAM human and workload evidence, audience/scope, CP grant/binding, server-derived context, legal actor and any transaction-bound approval at the consequential execution point. Missing, stale, revoked or unavailable authority fails closed. The buyer-commit route remains unavailable pending a canonical accepted Trade operation contract; source adapters, local flags or an HTTP response cannot prove connected Trade acceptance, native persistence, atomic approval redemption or production capability.

## Supplier registration

Zuribeans is two-sided: it also owns supplier application data and the applicant experience
(see docs/adr/0006-supplier-registration-data-ownership.md). The public supplier entry point
and application collect organisation details, a primary contact, structured product-capability
declarations and optional certifications. Declared capabilities are applicant assertions, not
verified supplier or product eligibility.

The supplier application database is ZuriBeans-owned state in PostgreSQL via Drizzle and
SUPPLIER_DB_URL; it is never shared with or a copy of any Baobab engine database. Under accepted
[ADR 0006](adr/0006-supplier-registration-data-ownership.md), ZuriBeans owns the supplier
application and its application/review qualification lifecycle for this estate. That local
lifecycle is authoritative for the ZuriBeans application record only. It does not create a
canonical Organisation or LegalEntity, CP market participation or entitlement, Trade seller
mandate, ERP Business Partner, inventory/title, product eligibility or regulatory permission.
A local supplier status alone cannot authorise a Trade operation or external regulated activity.
Staff review and owner-system linkage must use the applicable canonical owner contracts.

Supplier-facing legacy sign-in may reuse the Medusa customer session for continuity, but that
session proves only the associated commerce customer. The join to a supplier application is
not a platform identity or approval assertion. Redirect handling must continue to use the
safe-relative-path validator and reject cross-role workspace redirects.

## Remaining upstream gaps and evidence boundaries

Consult contracts.lock.yaml and the v3 execution register. The following are independent owner
dependencies, not permission to invent local contracts:

- Trade company membership, quotation, approval and seller-authority operations require
  accepted owner contracts and native execution enforcement before the corresponding journey
  can be enabled.
- Control Plane market records, Organisation/Tenant onboarding, legal-actor relationships,
  grants and bindings require current CP-owned records and evidence.
- IAM runtime/client registration, workload credentials, revocation and protected assurance
  require IAM-owned acceptance. Synthetic issuer tests are not connected identity acceptance.
- ERP Business Partner mapping, native posting guards, inventory/title and financial
  reconciliation require ERP-owned native proof.
- CMS publication, withdrawal, locale and cache parity require the accepted CMS delivery
  contract and provider evidence.
- Carrier transport, customs, document issuance, tax, PSP/bank movement and statutory
  approvals require their respective independent providers and authorities.
- Protected AWS credentials, network, KMS, residency, backup/restore and signed promotion
  require Infrastructure/Security acceptance.

The organisational classification mismatch this document used to record (Shared ADR-0001
describing Zuribeans as B2C/Astro) has been resolved upstream: Shared classifies Zuribeans
as B2B/Next.js in its canonical records.
