import { afterEach, expect, it, vi } from "vitest"
import { POST } from "./route"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it("keeps the uncontracted buyer commit route inert under every local flag", async () => {
  vi.stubEnv("ZURIBEANS_BUYER_COMMIT_ENABLED", "true")
  vi.stubEnv("ZURIBEANS_BUYER_HANDOFF_ENABLED", "true")
  vi.stubEnv("ZURIBEANS_IAM_ENVIRONMENT", "development")
  vi.stubEnv("ZURIBEANS_TRADE_BASE_URL", "https://trade.example.test")
  vi.stubEnv("ZURIBEANS_TRADE_PUBLISHABLE_KEY", "pk_test_only")
  const fetcher = vi.fn<typeof fetch>()
  vi.stubGlobal("fetch", fetcher)
  const response = POST()
  expect(response.status).toBe(404)
  expect(response.headers.get("cache-control")).toBe("no-store")
  expect(response.headers.has("set-cookie")).toBe(false)
  expect(await response.text()).toBe("")
  expect(fetcher).not.toHaveBeenCalled()
})
