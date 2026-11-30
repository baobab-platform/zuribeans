// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { BuyerIdentityWorkspace } from "./identity-workspace"

const csrfToken = "c".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"
const session = () =>
  Response.json({ authenticated: true, csrfToken, expiresAt: Date.now() + 120_000 })
const buyer = (expiresAt = Date.now() + 30_000) => ({
  organisationId,
  marketId: "market_za",
  roles: ["BUYER"],
  expiresAt,
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("BuyerIdentityWorkspace", () => {
  it("submits only non-authoritative selection metadata and displays a bounded context summary", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(session())
      .mockResolvedValueOnce(Response.json({ buyer: buyer() }))
    vi.stubGlobal("fetch", fetcher)
    render(<BuyerIdentityWorkspace />)
    const organisation = await screen.findByLabelText(/Canonical buyer Organisation ID/)
    fireEvent.change(organisation, { target: { value: organisationId.toUpperCase() } })
    fireEvent.click(screen.getByRole("button", { name: "Resolve buyer context" }))
    await screen.findByText("Buyer context verified")
    const request = fetcher.mock.calls[1][1]
    const body = JSON.parse(String(request?.body))
    expect(body).toEqual({ organisationId, countryCode: "ZA", csrfToken })
    expect(body).not.toHaveProperty("tenant_id")
    expect(body).not.toHaveProperty("principal_id")
    expect(body).not.toHaveProperty("roles")
    expect(request?.cache).toBe("no-store")
    expect(request?.credentials).toBe("same-origin")
  })

  it("does not render the selector for an unauthenticated session", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(Response.json({}, { status: 401 })),
    )
    render(<BuyerIdentityWorkspace />)
    expect((await screen.findByRole("link", { name: "Sign in" })).getAttribute("href")).toBe(
      "/buyer/login",
    )
    expect(screen.queryByLabelText(/Canonical buyer Organisation ID/)).toBeNull()
  })

  it("distinguishes an unavailable session check and retries the session lookup", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(session())
    vi.stubGlobal("fetch", fetcher)
    render(<BuyerIdentityWorkspace />)
    fireEvent.click(await screen.findByRole("button", { name: "Retry session check" }))
    expect(await screen.findByLabelText(/Canonical buyer Organisation ID/)).toBeTruthy()
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull()
  })

  it("returns to signed-out state only when the context endpoint reports a lost session", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(session())
        .mockResolvedValueOnce(
          Response.json({ code: "AUTHENTICATION_UNAVAILABLE_OR_DENIED" }, { status: 401 }),
        ),
    )
    render(<BuyerIdentityWorkspace />)
    fireEvent.change(await screen.findByLabelText(/Canonical buyer Organisation ID/), {
      target: { value: organisationId },
    })
    fireEvent.click(screen.getByRole("button", { name: "Resolve buyer context" }))
    expect((await screen.findByRole("link", { name: "Sign in" })).getAttribute("href")).toBe(
      "/buyer/login",
    )
    expect(screen.queryByLabelText(/Canonical buyer Organisation ID/)).toBeNull()
  })

  it("does not expose upstream refusal details", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(session())
        .mockResolvedValueOnce(
          Response.json({ code: "BUYER_NOT_AUTHORISED", secret: "private" }, { status: 403 }),
        ),
    )
    render(<BuyerIdentityWorkspace />)
    fireEvent.change(await screen.findByLabelText(/Canonical buyer Organisation ID/), {
      target: { value: organisationId },
    })
    fireEvent.click(screen.getByRole("button", { name: "Resolve buyer context" }))
    expect(await screen.findByText(/Buyer context could not be verified/)).toBeTruthy()
    expect(screen.queryByText(/private|BUYER_NOT_AUTHORISED/)).toBeNull()
  })

  it("invalidates a pending response when the Organisation selection changes", async () => {
    let resolveContext!: (response: Response) => void
    const pending = new Promise<Response>((resolve) => {
      resolveContext = resolve
    })
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(session())
      .mockReturnValueOnce(pending)
    vi.stubGlobal("fetch", fetcher)
    render(<BuyerIdentityWorkspace />)
    const organisation = await screen.findByLabelText(/Canonical buyer Organisation ID/)
    fireEvent.change(organisation, { target: { value: organisationId } })
    fireEvent.click(screen.getByRole("button", { name: "Resolve buyer context" }))
    fireEvent.change(organisation, { target: { value: "019a0915-a8c0-7000-8000-00000000a002" } })
    resolveContext(Response.json({ buyer: buyer() }))
    await Promise.resolve()
    await Promise.resolve()
    expect(screen.queryByText("Buyer context verified")).toBeNull()
    expect(screen.queryByText(/Buyer context could not be verified/)).toBeNull()
  })

  it("removes an expired context summary when the browser resumes", async () => {
    const expiresAt = Date.now() + 30_000
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(session())
        .mockResolvedValueOnce(Response.json({ buyer: buyer(expiresAt) })),
    )
    render(<BuyerIdentityWorkspace />)
    fireEvent.change(await screen.findByLabelText(/Canonical buyer Organisation ID/), {
      target: { value: organisationId },
    })
    fireEvent.click(screen.getByRole("button", { name: "Resolve buyer context" }))
    await screen.findByText("Buyer context verified")
    vi.spyOn(Date, "now").mockReturnValue(expiresAt + 1)
    fireEvent.focus(window)
    expect(screen.queryByText("Buyer context verified")).toBeNull()
    expect(screen.getByText(/buyer context expired/i)).toBeTruthy()
  })

  it("provides a CSRF-bound local logout action", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValueOnce(session()))
    render(<BuyerIdentityWorkspace />)
    await screen.findByLabelText(/Canonical buyer Organisation ID/)
    const logout = screen.getByRole("button", { name: "Sign out" })
    expect(logout.closest("form")).toHaveAttribute("action", "/api/iam/logout")
    expect(logout.closest("form")).toHaveAttribute("method", "post")
    expect(logout.closest("form")?.querySelector('input[name="csrfToken"]')).toHaveValue(csrfToken)
  })
})
