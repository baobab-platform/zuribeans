/**
 * ADR-0011/0012 use a shared interim operations key, not a staff identity.
 * Keep audit attribution server-owned and explicitly non-personal until the
 * estate adopts an accepted IAM/CP staff-actor contract.
 */
export const OPS_STAFF_ACTOR = "staff:ops" as const
