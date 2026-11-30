# Interim supplier operations attribution boundary

**Status:** Development/interim control under accepted ADR-0011 and ADR-0012.  
**Scope:** `/ops/suppliers` actions while authentication remains the shared `SUPPLIER_ADMIN_API_KEY`.

## Current authority boundary

Accepted ADR-0011/0012 explicitly state that the shared API key is not a general staff identity system. It establishes access to the interim supplier-operations surface only. It does not identify an individual operator, establish IAM assurance, create a canonical Principal, or grant wider staff, finance, procurement or platform administration authority.

## Audit attribution

The browser must not submit an `actor` value that is copied into supplier status events, verification records, document references or ERP projection requests. Such a field is user-controlled and can fabricate a named `staff:...` attribution even when the shared-key gate is the only authentication evidence.

All writes through this interim surface therefore use the server-owned marker `staff:ops`. This is deliberately a shared, non-personal operator marker. It is not a claim that a particular employee performed the action and must not be used as evidence of individual accountability or privileged assurance.

The UI discloses this limitation. Server actions continue to enforce the existing interim operations session and the supplier lifecycle/repository invariants. No applicant-facing action is granted staff authority.

## Required successor

Replace this interim gate only through a separately reviewed implementation using accepted IAM/CP staff actor, session, tenant/Organisation scope and operation-specific authorization contracts. The successor must derive actor identity and authority server-side, bind audit evidence to the canonical Principal/session and current scope, and preserve negative tests for wrong role, wrong Organisation, revoked/stale session, missing grant and unavailable authority.

Until that work is accepted and connected, the current shared-key surface remains an interim supplier-operations mechanism, not a production staff identity or general operations console.
