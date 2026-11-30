// @vitest-environment node
import { randomBytes } from "node:crypto"
import { NextRequest } from "next/server"
import { afterEach, describe, expect, it, vi } from "vitest"
vi.mock("server-only", () => ({}))
import { authHandlers, SESSION } from "../oidc/handlers"
import { readAuthSettings, type AuthSettings } from "../oidc/settings"
import { ConfidentialSessionStore, type ConfidentialSession } from "../store/confidential-store"
import { readBuyerHandoffSettings, resolveBuyerHandoff } from "./handoff"

const ORG = "019a0915-a8c0-7000-8000-00000000a001"
const OTHER = "019a0915-a8c0-7000-8000-00000000a002"
function syntheticJws(claims: Record<string, string>) {
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url")
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url")
  const signature = Buffer.from("deterministic-test-signature").toString("base64url")
  return `${header}.${payload}.${signature}`
}
const HUMAN_TOKEN = syntheticJws({ sub: "synthetic-human" })
const WORKLOAD_TOKEN = syntheticJws({ client_id: "baobab-dev-zuribeans-bff" })
const settings: AuthSettings = {
  origin: "https://zuribeans.example.test",
  issuer: "https://iam.example.test",
  clientId: "baobab-dev-zuribeans-bff",
  clientSecret: "private-bff-client-credential",
  redirectUri: "https://zuribeans.example.test/api/iam/callback",
  introspectionEndpoint: "https://iam.example.test/introspect",
  algorithm: "RS256",
}
const target = {
  endpoint: "https://trade.example.test/store/b2b/buyer-context",
  publishableKey: "pk_synthetic_store_key_00001",
}
const selection = { organisationId: ORG, countryCode: "UG" }
const session = (): ConfidentialSession => ({
  issuer: settings.issuer,
  subject: "synthetic-human",
  accessToken: HUMAN_TOKEN,
  csrfToken: "c".repeat(43),
  createdAt: Date.now() - 1000,
  expiresAt: Date.now() + 120000,
})

function peer(
  change: {
    human?: object
    caller?: object
    context?: object
    failTrade?: boolean
    expiresIn?: number
    workloadToken?: string
  } = {},
) {
  const calls: Array<{ url: string; headers: Headers; body: string }> = []
  const fetcher = vi.fn<typeof fetch>(async (input, init) => {
    const url = String(input),
      body = String(init?.body ?? ""),
      headers = new Headers(init?.headers)
    calls.push({ url, headers, body })
    expect(init?.cache).toBe("no-store")
    expect(init?.redirect).toBe("error")
    if (url.endsWith("/.well-known/openid-configuration"))
      return Response.json({
        issuer: settings.issuer,
        authorization_endpoint: settings.issuer + "/authorize",
        token_endpoint: settings.issuer + "/token",
        jwks_uri: settings.issuer + "/jwks",
        response_types_supported: ["code"],
        code_challenge_methods_supported: ["S256"],
        id_token_signing_alg_values_supported: ["RS256"],
        token_endpoint_auth_methods_supported: ["client_secret_basic"],
      })
    if (url.endsWith("/token")) {
      expect(headers.has("x-publishable-api-key")).toBe(false)
      expect(new URLSearchParams(body).get("grant_type")).toBe("client_credentials")
      expect(new URLSearchParams(body).get("scope")).toBe("trade:buyer-handoff")
      expect(new URLSearchParams(body).get("audience")).toBe("baobab-trade")
      expect(headers.get("authorization")).toBe(
        "Basic " + Buffer.from(settings.clientId + ":" + settings.clientSecret).toString("base64"),
      )
      return Response.json({
        access_token: change.workloadToken ?? WORKLOAD_TOKEN,
        expires_in: change.expiresIn ?? 60,
        token_type: "Bearer",
      })
    }
    if (url.endsWith("/introspect")) {
      expect(headers.has("x-publishable-api-key")).toBe(false)
      const human =
        new URLSearchParams(body).get("token") !== (change.workloadToken ?? WORKLOAD_TOKEN)
      return Response.json({
        active: true,
        iss: settings.issuer,
        sub: human ? "synthetic-human" : settings.clientId,
        client_id: settings.clientId,
        actor_type: human ? "human" : "workload",
        aud: ["baobab-trade"],
        scope: human ? "openid trade:buy" : "trade:buyer-handoff",
        exp: Math.floor(Date.now() / 1000) + (human ? 120 : 60),
        ...(human ? change.human : change.caller),
      })
    }
    expect(url).toBe(target.endpoint)
    if (change.failTrade) return Response.json({ private_token: "never-release" }, { status: 503 })
    expect(headers.get("authorization")).toBe("Bearer " + (change.workloadToken ?? WORKLOAD_TOKEN))
    expect(headers.get("x-publishable-api-key")).toBe(target.publishableKey)
    expect(headers.get("authorization")).not.toContain("human")
    const request = JSON.parse(body)
    expect(request.subject_token).toBe(session().accessToken)
    expect(request.requested_organisation_id).toBe(ORG)
    expect(request.requested_country_code).toBe("UG")
    expect(request).not.toHaveProperty("tenant_id")
    expect(request).not.toHaveProperty("principal_id")
    return Response.json({
      context_id: OTHER,
      decision_id: OTHER,
      correlation_id: request.correlation_id,
      actor_type: "HUMAN",
      actor_principal_id: OTHER,
      external_identity_id: OTHER,
      tenant_id: "tn_synthetic",
      digital_estate_id: "zuribeans",
      engine_instance_id: "ei_trade",
      canonical_organisation_id: ORG,
      buyer_organisation_id: "b2borg_synthetic",
      buyer_membership_id: "b2bmem_synthetic",
      membership_revision: 2,
      market_id: "market_ug",
      cp_context_id: OTHER,
      operation: "trade.buyer-context.resolve",
      policy_revision: "source-test-only",
      roles: ["BUYER"],
      decision: { outcome: "ALLOW", reasons: [] },
      evaluated_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30000).toISOString(),
      private_token: "never-release",
      ...change.context,
    })
  })
  return { calls, fetcher }
}
afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe("confidential buyer handoff (source tests, not native qualification)", () => {
  it("bounds the display summary when rounded expires_in is slightly earlier than signed IAM expiry", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-10-29T00:00:00.950Z"))
    const signedExpiry = (Math.floor(Date.now() / 1000) + 55) * 1000
    const p = peer({
      expiresIn: 54,
      caller: { exp: signedExpiry / 1000 },
      context: { expires_at: new Date(signedExpiry).toISOString() },
    })
    const result = await resolveBuyerHandoff(session(), settings, target, selection, p.fetcher)
    expect(result.expiresAt).toBe(Date.now() + 54000)
    expect(result.expiresAt).toBeLessThan(signedExpiry)
  })

  it("still refuses a context beyond either independently verified issuer expiry", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-10-29T00:00:00.950Z"))
    const expiry = (Math.floor(Date.now() / 1000) + 55) * 1000
    const caller = peer({
      expiresIn: 54,
      caller: { exp: expiry / 1000 },
      context: { expires_at: new Date(expiry + 1).toISOString() },
    })
    await expect(
      resolveBuyerHandoff(session(), settings, target, selection, caller.fetcher),
    ).rejects.toThrow()
    const human = peer({ human: { exp: Math.floor(Date.now() / 1000) + 10 } })
    await expect(
      resolveBuyerHandoff(session(), settings, target, selection, human.fetcher),
    ).rejects.toThrow()
  })

  it("never returns a summary beyond shorter BFF custody", async () => {
    const value = session()
    value.expiresAt = Date.now() + 10000
    const p = peer()
    const result = await resolveBuyerHandoff(value, settings, target, selection, p.fetcher)
    expect(result.expiresAt).toBe(value.expiresAt)
  })
  it("uses distinct human and BFF evidence and returns only the selected display summary", async () => {
    const p = peer()
    const result = await resolveBuyerHandoff(session(), settings, target, selection, p.fetcher)
    expect(result).toMatchObject({ organisationId: ORG, marketId: "market_ug", roles: ["BUYER"] })
    expect(Object.keys(result).sort()).toEqual(["expiresAt", "marketId", "organisationId", "roles"])
    expect(JSON.stringify(result)).not.toMatch(/private|principal|token|context_id/)
  })
  it.each([
    { human: { active: false } },
    { human: { aud: ["baobab-trade", "other"] } },
    { caller: { sub: "synthetic-human" } },
    { caller: { active: false } },
    { caller: { scope: "trade:buy trade:buyer-handoff" } },
    { caller: { aud: "baobab-control-plane" } },
    { human: { actor_type: "workload" } },
    { caller: { actor_type: "human" } },
  ])("refuses invalid issuer evidence before forwarding to Trade: %j", async (change) => {
    const p = peer(change)
    await expect(
      resolveBuyerHandoff(session(), settings, target, selection, p.fetcher),
    ).rejects.toThrow()
    expect(p.calls.some((c) => c.url === target.endpoint)).toBe(false)
  })
  it.each([
    { canonical_organisation_id: OTHER },
    { correlation_id: OTHER },
    { expires_at: new Date(Date.now() + 300000).toISOString() },
    { decision: { outcome: "DENY", reasons: ["BUYER_NOT_AUTHORISED"] } },
    { roles: ["SUPER_ADMIN"] },
    { roles: ["BUYER", "BUYER"] },
  ])("refuses mismatched or stale derived context: %j", async (context) => {
    const p = peer({ context })
    await expect(
      resolveBuyerHandoff(session(), settings, target, selection, p.fetcher),
    ).rejects.toThrow()
  })
  it.each(["human", "workload"])("refuses opaque %s access tokens before Trade", async (kind) => {
    const p = peer({ workloadToken: kind === "workload" ? "opaque-workload-token" : undefined })
    const value = session()
    if (kind === "human") value.accessToken = "opaque-human-token"
    await expect(
      resolveBuyerHandoff(value, settings, target, selection, p.fetcher),
    ).rejects.toThrow()
    expect(p.calls.some((call) => call.url === target.endpoint)).toBe(false)
  })
  it.each(["a.b.c", "12345678901.a.b", `${"a".repeat(8190)}.b.c`])(
    "rejects subject tokens outside the Shared v1.1 length/shape bounds before Trade: %s",
    async (token) => {
      const value = session()
      value.accessToken = token
      const p = peer()
      await expect(
        resolveBuyerHandoff(value, settings, target, selection, p.fetcher),
      ).rejects.toThrow()
      expect(p.calls.some((call) => call.url === target.endpoint)).toBe(false)
    },
  )
  it("rejects an oversized workload JWS before Trade", async () => {
    const p = peer({ workloadToken: `${"a".repeat(8190)}.b.c` })
    await expect(
      resolveBuyerHandoff(session(), settings, target, selection, p.fetcher),
    ).rejects.toThrow()
    expect(p.calls.some((call) => call.url === target.endpoint)).toBe(false)
  })
  it("distinguishes an expired/invalid session from transient IAM unavailability", async () => {
    const records = new Map<string, string>()
    const store = new ConfidentialSessionStore(
      {
        execute: async ([op, key, value]) => {
          if (op === "SET") {
            records.set(key, value)
            return "OK"
          }
          if (op === "DEL") return records.delete(key) ? 1 : 0
          return records.get(key) ?? null
        },
      },
      { active: "test", keys: { test: randomBytes(32) } },
      "source-test",
    )
    const handle = await store.createSession(session())
    const request = new NextRequest(settings.origin + "/api/iam/session", {
      headers: { cookie: `${SESSION}=${handle}` },
    })
    const offline = authHandlers({
      settings: () => settings,
      store: () => store,
      fetcher: vi.fn<typeof fetch>(async () => {
        throw new Error("private network detail")
      }),
    })
    const unavailable = await offline.session(request)
    expect(unavailable.status).toBe(503)
    expect(await unavailable.text()).not.toContain("private network detail")

    const revoked = authHandlers({
      settings: () => settings,
      store: () => store,
      fetcher: vi.fn<typeof fetch>(async () => Response.json({ active: false })),
    })
    expect((await revoked.session(request)).status).toBe(401)
  })

  it("returns retryable unavailability for a transient buyer-context upstream failure", async () => {
    const records = new Map<string, string>()
    const store = new ConfidentialSessionStore(
      {
        execute: async ([op, key, value]) => {
          if (op === "SET") {
            records.set(key, value)
            return "OK"
          }
          if (op === "DEL") return records.delete(key) ? 1 : 0
          return records.get(key) ?? null
        },
      },
      { active: "test", keys: { test: randomBytes(32) } },
      "source-test",
    )
    const value = session()
    const handle = await store.createSession(value)
    const fetcher = vi.fn<typeof fetch>(async () => {
      throw new Error("private network detail")
    })
    const handlers = authHandlers({
      settings: () => settings,
      store: () => store,
      buyerSettings: () => target,
      fetcher,
    })
    const request = new NextRequest(settings.origin + "/api/buyer/context", {
      method: "POST",
      headers: {
        cookie: `${SESSION}=${handle}`,
        origin: settings.origin,
        "content-type": "application/json",
        "sec-fetch-site": "same-origin",
      },
      body: JSON.stringify({ ...selection, csrfToken: value.csrfToken }),
    })
    const response = await handlers.buyerContext(request)
    expect(response.status).toBe(503)
    expect(await response.text()).not.toContain("private network detail")
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it("returns a generic 403 for a Trade buyer-context refusal without converting it to session loss", async () => {
    const records = new Map<string, string>()
    const store = new ConfidentialSessionStore(
      {
        execute: async ([op, key, value]) => {
          if (op === "SET") {
            records.set(key, value)
            return "OK"
          }
          if (op === "DEL") return records.delete(key) ? 1 : 0
          return records.get(key) ?? null
        },
      },
      { active: "test", keys: { test: randomBytes(32) } },
      "source-test",
    )
    const value = session()
    const handle = await store.createSession(value)
    const p = peer({ context: { canonical_organisation_id: OTHER } })
    const handlers = authHandlers({
      settings: () => settings,
      store: () => store,
      buyerSettings: () => target,
      fetcher: p.fetcher,
    })
    const request = new NextRequest(settings.origin + "/api/buyer/context", {
      method: "POST",
      headers: {
        cookie: `${SESSION}=${handle}`,
        origin: settings.origin,
        "content-type": "application/json",
        "sec-fetch-site": "same-origin",
      },
      body: JSON.stringify({ ...selection, csrfToken: value.csrfToken }),
    })
    const response = await handlers.buyerContext(request)
    expect(response.status).toBe(403)
    expect(await response.text()).not.toMatch(/private_token|principal|context_id/)
  })

  it("refuses the uncontracted buyer commit endpoint with zero outbound effects under every local flag", async () => {
    vi.stubEnv("ZURIBEANS_BUYER_COMMIT_ENABLED", "true")
    vi.stubEnv("ZURIBEANS_BUYER_HANDOFF_ENABLED", "true")
    vi.stubEnv("ZURIBEANS_IAM_ENVIRONMENT", "development")
    vi.stubEnv("ZURIBEANS_TRADE_BASE_URL", "https://trade.example.test")
    vi.stubEnv("ZURIBEANS_TRADE_PUBLISHABLE_KEY", target.publishableKey)
    const fetcher = vi.fn<typeof fetch>()
    const handlers = authHandlers({
      settings: () => settings,
      store: () => ({ readSession: async () => session() }) as never,
      fetcher,
    })
    const request = new NextRequest("https://zuribeans.example.test/api/buyer/commit", {
      method: "POST",
      headers: {
        cookie: `${SESSION}=${"a".repeat(43)}`,
        "content-type": "application/json",
        origin: settings.origin,
        "sec-fetch-site": "same-origin",
      },
      body: JSON.stringify({ ...selection, csrfToken: "c".repeat(43) }),
    })
    const response = await handlers.buyerCommit(request)
    expect(response.status).toBe(404)
    expect(fetcher).not.toHaveBeenCalled()
  })
  it("has no Medusa, CP or insecure endpoint fallback", () => {
    expect(readBuyerHandoffSettings({})).toBeNull()
    expect(() =>
      readBuyerHandoffSettings({
        ZURIBEANS_BUYER_HANDOFF_ENABLED: "true",
        ZURIBEANS_TRADE_BASE_URL: "http://localhost",
      }),
    ).toThrow()
    expect(() =>
      readBuyerHandoffSettings({
        ZURIBEANS_BUYER_HANDOFF_ENABLED: "true",
        ZURIBEANS_TRADE_BASE_URL: "https://user:secret@trade.test",
      }),
    ).toThrow()
    expect(
      readBuyerHandoffSettings({
        ZURIBEANS_BUYER_HANDOFF_ENABLED: "true",
        ZURIBEANS_TRADE_BASE_URL: "https://trade.test",
        ZURIBEANS_TRADE_PUBLISHABLE_KEY: target.publishableKey,
      }),
    ).toEqual({
      endpoint: "https://trade.test/store/b2b/buyer-context",
      publishableKey: target.publishableKey,
    })
    for (const key of [undefined, "", "sk_not_a_store_key", "pk_short"]) {
      expect(() =>
        readBuyerHandoffSettings({
          ZURIBEANS_BUYER_HANDOFF_ENABLED: "true",
          ZURIBEANS_TRADE_BASE_URL: "https://trade.test",
          ZURIBEANS_TRADE_PUBLISHABLE_KEY: key,
        }),
      ).toThrow()
    }
    const auth = readAuthSettings({
      ZURIBEANS_IAM_BFF_ENABLED: "true",
      ZURIBEANS_IAM_ENVIRONMENT: "development",
      ZURIBEANS_IAM_ORIGIN: settings.origin,
      BAOBAB_IAM_ISSUER: settings.issuer,
      BAOBAB_IAM_CLIENT_ID: settings.clientId,
      ZURIBEANS_IAM_CLIENT_SECRET: settings.clientSecret,
      BAOBAB_IAM_AUDIENCE: "baobab-trade",
      BAOBAB_IAM_INTROSPECTION_ENDPOINT: settings.introspectionEndpoint,
    })
    expect(auth?.issuer).toBe(settings.issuer)
  })
  it("checks origin, custody and CSRF before network work and emits no credentials", async () => {
    const records = new Map<string, string>()
    const store = new ConfidentialSessionStore(
      {
        execute: async ([op, key, value]) => {
          if (op === "SET") {
            records.set(key, value)
            return "OK"
          }
          if (op === "DEL") return records.delete(key) ? 1 : 0
          return records.get(key) ?? null
        },
      },
      { active: "test", keys: { test: randomBytes(32) } },
      "source-test",
    )
    const value = session(),
      handle = await store.createSession(value),
      p = peer()
    const handlers = authHandlers({
      settings: () => settings,
      store: () => store,
      buyerSettings: () => target,
      fetcher: p.fetcher,
    })
    const request = (body: object, origin = settings.origin, cookie = SESSION + "=" + handle) =>
      new NextRequest(settings.origin + "/api/buyer/context", {
        method: "POST",
        headers: { origin, "content-type": "application/json", cookie },
        body: JSON.stringify(body),
      })
    for (const req of [
      request({ ...selection, csrfToken: "x".repeat(43) }),
      request({ ...selection, csrfToken: value.csrfToken }, "https://attacker.test"),
      request({ ...selection, csrfToken: value.csrfToken, tenant_id: "tn_other" }),
      request(
        { ...selection, csrfToken: value.csrfToken },
        settings.origin,
        SESSION + "=" + handle + "; " + SESSION + "=" + handle,
      ),
    ]) {
      const response = await handlers.buyerContext(req)
      expect(response.status).toBe(401)
      expect(response.headers.get("cache-control")).toBe("private, no-store")
    }
    expect(p.fetcher).not.toHaveBeenCalled()
    const response = await handlers.buyerContext(
      request({ ...selection, csrfToken: value.csrfToken }),
    )
    expect(response.status).toBe(200)
    expect(await response.text()).not.toMatch(/private|principal|token|context_id/)
  })
})
