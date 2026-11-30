// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { BuyerIdentityForm } from "./identity-form"

const action = vi.hoisted(() => vi.fn())
vi.mock("@/app/buyer/workspace/actions", () => ({
  resolveBuyerContextAction: action,
}))

const csrfToken = "c".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"
const buyer = {
  organisationId,
  marketId: "market_za",
  roles: ["BUYER"],
  expiresAt: Date.now() + 30_000,
}

afterEach(() => {
  cleanup()
  action.mockReset()
})

describe("BuyerIdentityForm", () => {
  it("submits only the Organisation selection and CSRF token to the server action", async () => {
    action.mockResolvedValueOnce({ status: "ready", buyer })
    render(<BuyerIdentityForm csrfToken={csrfToken} />)
    fireEvent.change(screen.getByLabelText(/Canonical buyer Organisation ID/), {
      target: { value: organisationId },
    })
    const form = screen.getByRole("button", { name: "Resolve buyer context" }).closest("form")
    expect(form).not.toBeNull()
    await act(async () => {
      fireEvent.submit(form!)
    })
    expect(await screen.findByText("Buyer context verified")).toBeTruthy()
    const [, submitted] = action.mock.calls[0]
    expect(submitted.get("organisationId")).toBe(organisationId)
    expect(submitted.get("countryCode")).toBe("ZA")
    expect(submitted.get("csrfToken")).toBe(csrfToken)
    expect(submitted.get("principal_id")).toBeNull()
    expect(submitted.get("roles")).toBeNull()
  })

  it("does not expose Trade refusal details", async () => {
    action.mockResolvedValueOnce({ status: "refused" })
    render(<BuyerIdentityForm csrfToken={csrfToken} />)
    const form = screen.getByRole("button", { name: "Resolve buyer context" }).closest("form")
    await act(async () => {
      fireEvent.submit(form!)
    })
    expect(await screen.findByText(/Trade could not verify/)).toBeTruthy()
    expect(screen.queryByText(/BUYER_NOT_AUTHORISED|private/)).toBeNull()
  })

  it("offers sign-in when the server action detects an expired session", async () => {
    action.mockResolvedValueOnce({ status: "signed-out" })
    render(<BuyerIdentityForm csrfToken={csrfToken} />)
    const form = screen.getByRole("button", { name: "Resolve buyer context" }).closest("form")
    await act(async () => {
      fireEvent.submit(form!)
    })
    expect(await screen.findByRole("link", { name: "Sign in again" })).toHaveAttribute(
      "href",
      "/buyer/login",
    )
  })

  it("keeps upstream unavailability distinct from an expired session", async () => {
    action.mockResolvedValueOnce({ status: "unavailable" })
    render(<BuyerIdentityForm csrfToken={csrfToken} />)
    const form = screen.getByRole("button", { name: "Resolve buyer context" }).closest("form")
    await act(async () => {
      fireEvent.submit(form!)
    })
    expect(await screen.findByText(/temporarily unavailable/)).toBeTruthy()
    expect(screen.queryByRole("link", { name: "Sign in again" })).toBeNull()
  })
})
