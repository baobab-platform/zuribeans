// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  redirect: vi.fn(),
  isOpsAuthenticated: vi.fn(),
  transitionSupplierStatus: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}))

vi.mock("@/lib/auth/ops-session", () => ({
  clearOpsSessionCookie: vi.fn(),
  isOpsAuthenticated: mocks.isOpsAuthenticated,
  setOpsSessionCookie: vi.fn(),
}))

vi.mock("@/lib/supplier/repository", () => ({
  addSupplierDocumentReference: vi.fn(),
  setCapabilityVerification: vi.fn(),
  setCertificationVerification: vi.fn(),
  setErpProjectionStatus: vi.fn(),
  transitionSupplierStatus: mocks.transitionSupplierStatus,
}))

import { opsTransitionAction } from "./actions"

beforeEach(() => {
  vi.clearAllMocks()
  mocks.isOpsAuthenticated.mockResolvedValue(true)
  mocks.transitionSupplierStatus.mockResolvedValue(undefined)
  mocks.redirect.mockImplementation((location: string) => {
    throw new Error(`NEXT_REDIRECT:${location}`)
  })
})

describe("supplier operations audit attribution", () => {
  it("ignores a browser-supplied actor and records only the server-owned interim marker", async () => {
    const formData = new FormData()
    formData.set("id", "supplier-1")
    formData.set("status", "under_review")
    formData.set("actor", "alice-admin")
    formData.set("reason", "Review started")

    await expect(opsTransitionAction(formData)).rejects.toThrow(
      "NEXT_REDIRECT:/ops/suppliers/supplier-1",
    )

    expect(mocks.transitionSupplierStatus).toHaveBeenCalledWith({
      supplierOrganisationId: "supplier-1",
      toStatus: "under_review",
      actor: "staff:ops",
      reason: "Review started",
    })
  })
})
