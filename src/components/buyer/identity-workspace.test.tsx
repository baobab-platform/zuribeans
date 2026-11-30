// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  readBuyerWorkspaceSession: vi.fn(),
  readBuyerWorkspaceSelection: vi.fn(),
  resolveBuyerWorkspaceSelection: vi.fn(),
}))

vi.mock("@/lib/iam/buyer/workspace-session", () => mocks)

import { BuyerIdentityWorkspace } from "./identity-workspace"

const csrfToken = "c".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"
const selection = { organisationId, countryCode: "UG" }
const buyer = {
  organisationId,
  marketId: "market_ug",
  roles: ["BUYER"],
  expiresAt: Date.now() + 30_000,
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.readBuyerWorkspaceSession.mockResolvedValue({
    status: "ready",
    csrfToken,
    expiresAt: Date.now() + 120_000,
  })
  mocks.readBuyerWorkspaceSelection.mockResolvedValue(selection)
  mocks.resolveBuyerWorkspaceSelection.mockResolvedValue({ status: "ready", buyer })
})

describe("BuyerIdentityWorkspace server rendering", () => {
  it("renders a native POST form with only selection and CSRF fields", async () => {
    const html = renderToStaticMarkup(await BuyerIdentityWorkspace({ status: "selected" }))

    expect(html).toContain('action="/api/buyer/workspace/resolve"')
    expect(html).toContain('method="post"')
    expect(html).toContain('name="csrfToken"')
    expect(html).toContain(`value="${csrfToken}"`)
    expect(html).toContain('name="organisationId"')
    expect(html).toContain('name="countryCode"')
    expect(html).toContain("Buyer context verified")
    expect(html).not.toContain("accessToken")
    expect(html).not.toContain("principal_id")
    expect(html).not.toContain("tenant_id")
  })

  it("renders only a generic refusal when Trade denies the selection", async () => {
    mocks.resolveBuyerWorkspaceSelection.mockResolvedValueOnce({ status: "refused" })
    const html = renderToStaticMarkup(await BuyerIdentityWorkspace({}))

    expect(html).toContain("Trade could not verify this buyer Organisation")
    expect(html).not.toContain("BUYER_NOT_AUTHORISED")
    expect(html).not.toContain("private-upstream-detail")
    expect(html).not.toContain("Resolved buyer context")
  })

  it("does not render a buyer form for an expired session", async () => {
    mocks.readBuyerWorkspaceSession.mockResolvedValueOnce({ status: "signed-out" })
    const html = renderToStaticMarkup(await BuyerIdentityWorkspace({}))

    expect(html).toContain('href="/buyer/login"')
    expect(html).not.toContain("/api/buyer/workspace/resolve")
    expect(mocks.readBuyerWorkspaceSelection).not.toHaveBeenCalled()
  })

  it("keeps upstream unavailability distinct from an expired session", async () => {
    mocks.readBuyerWorkspaceSession.mockResolvedValueOnce({ status: "unavailable" })
    const html = renderToStaticMarkup(await BuyerIdentityWorkspace({}))

    expect(html).toContain("secure identity session is temporarily unavailable")
    expect(html).not.toContain('href="/buyer/login"')
  })
})
