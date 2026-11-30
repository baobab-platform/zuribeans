// @vitest-environment node
import { NextRequest } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  readAuthSettings: vi.fn(),
  createConfidentialStoreFromEnv: vi.fn(),
  readSession: vi.fn(),
}))

vi.mock("@/lib/iam/oidc/settings", () => ({
  readAuthSettings: mocks.readAuthSettings,
}))
vi.mock("@/lib/iam/store/redis-backend", () => ({
  createConfidentialStoreFromEnv: mocks.createConfidentialStoreFromEnv,
}))

import { POST } from "./route"
import { BUYER_WORKSPACE_SELECTION_COOKIE } from "@/lib/iam/buyer/handoff"

const origin = "http://localhost:3000"
const handle = "s".repeat(43)
const csrfToken = "c".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"

function request(fields: Record<string, string>, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/buyer/workspace/resolve", {
    method: "POST",
    headers: {
      origin,
      "sec-fetch-site": "same-origin",
      cookie: `__Host-zb-iam-session=${handle}`,
      "content-type": "application/x-www-form-urlencoded",
      ...headers,
    },
    body: new URLSearchParams(fields),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.readAuthSettings.mockReturnValue({ origin })
  mocks.readSession.mockResolvedValue({ csrfToken })
  mocks.createConfidentialStoreFromEnv.mockReturnValue({ readSession: mocks.readSession })
})

describe("POST /api/buyer/workspace/resolve", () => {
  it("stores only a short-lived selection hint after same-origin and CSRF validation", async () => {
    const response = await POST(request({ csrfToken, organisationId, countryCode: "UG" }))

    expect(response.status).toBe(303)
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/buyer/workspace?status=selected",
    )
    expect(mocks.readSession).toHaveBeenCalledWith(handle)
    const cookie = response.cookies.get(BUYER_WORKSPACE_SELECTION_COOKIE)
    expect(cookie?.value).toBe(JSON.stringify({ organisationId, countryCode: "UG" }))
    const setCookie = response.headers.get("set-cookie") ?? ""
    expect(setCookie).toContain("HttpOnly")
    expect(setCookie).toContain("Secure")
    expect(setCookie).toContain("SameSite=Strict")
    expect(setCookie).toContain("Max-Age=60")
  })

  it("rejects cross-origin requests before reading the confidential session", async () => {
    const response = await POST(
      request({ csrfToken, organisationId, countryCode: "UG" }, { origin: "https://evil.example" }),
    )

    expect(response.status).toBe(303)
    expect(response.headers.get("location")).toContain("status=invalid")
    expect(mocks.readSession).not.toHaveBeenCalled()
    expect(response.cookies.get(BUYER_WORKSPACE_SELECTION_COOKIE)).toBeUndefined()
  })

  it("rejects invalid CSRF and refuses extra authority fields", async () => {
    const badCsrf = await POST(
      request({ csrfToken: "x".repeat(43), organisationId, countryCode: "UG" }),
    )
    expect(badCsrf.headers.get("location")).toContain("status=invalid")
    expect(badCsrf.cookies.get(BUYER_WORKSPACE_SELECTION_COOKIE)).toBeUndefined()

    const extraField = await POST(
      request({ csrfToken, organisationId, countryCode: "UG", principal_id: "principal_1" }),
    )
    expect(extraField.headers.get("location")).toContain("status=invalid")
    expect(extraField.cookies.get(BUYER_WORKSPACE_SELECTION_COOKIE)).toBeUndefined()
  })

  it("clears a prior selection when the submitted Organisation identifier is invalid", async () => {
    const response = await POST(
      request({ csrfToken, organisationId: "not-a-uuid", countryCode: "UG" }),
    )

    expect(response.headers.get("location")).toContain("status=invalid")
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0")
  })
})
