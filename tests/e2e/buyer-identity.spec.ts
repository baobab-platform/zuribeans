import { expect, test } from "@playwright/test"

const csrfToken = "c".repeat(43)
const sessionHandle = "s".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"
const sessionCookie = `__Host-zb-iam-session=${sessionHandle}; Path=/; Secure; HttpOnly; SameSite=Strict`
const callbackDocument =
  '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="referrer" content="no-referrer">' +
  '<meta http-equiv="refresh" content="0;url=/buyer/workspace">' +
  "<title>Completing sign-in</title></head><body>" +
  '<p>Completing sign-in. <a href="/buyer/workspace">Continue to your account</a>.</p>' +
  "</body></html>"

test.describe("Baobab Identity buyer browser boundary", () => {
  test("lands on the separate workspace and retains a Strict session cookie after provider return", async ({
    page,
  }) => {
    let strictCookieSeenOnSession = false
    let strictCookieSeenOnContext = false
    let submittedBody: Record<string, unknown> | null = null

    // Synthetic provider boundary: the callback response body/cookie contract is
    // exercised in a real browser; IAM cryptography and connected acceptance
    // remain covered by the server-side protocol tests and owner evidence.
    await page.route("**/api/iam/login", (route) =>
      route.fulfill({
        status: 303,
        headers: { location: "https://iam.example.test/authorize?client_id=synthetic" },
      }),
    )
    await page.route("https://iam.example.test/**", (route) =>
      route.fulfill({
        status: 302,
        headers: {
          location: "http://127.0.0.1:3000/api/iam/callback?code=synthetic&state=synthetic",
        },
      }),
    )
    await page.route("**/api/iam/callback**", (route) =>
      route.fulfill({
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "set-cookie": sessionCookie,
          "cache-control": "private, no-store",
        },
        body: callbackDocument,
      }),
    )
    await page.route("**/api/iam/session", async (route) => {
      strictCookieSeenOnSession = (route.request().headers().cookie ?? "").includes(
        `__Host-zb-iam-session=${sessionHandle}`,
      )
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          csrfToken,
          expiresAt: Date.now() + 120_000,
        }),
      })
    })
    await page.route("**/api/buyer/context", async (route) => {
      strictCookieSeenOnContext = (route.request().headers().cookie ?? "").includes(
        `__Host-zb-iam-session=${sessionHandle}`,
      )
      submittedBody = route.request().postDataJSON() as Record<string, unknown>
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          buyer: {
            organisationId,
            marketId: "market_za",
            roles: ["BUYER"],
            expiresAt: Date.now() + 30_000,
          },
        }),
      })
    })

    await page.goto("/buyer/login")
    const credentials = page.getByRole("region", { name: "Portal credentials" })
    await expect(credentials).toBeVisible()
    // The existing Medusa password journey continues to target /account.
    await expect(credentials.locator('input[name="next"]').first()).toHaveValue("/account")
    await page.getByRole("button", { name: "Continue with Baobab Identity" }).click()

    await expect(page).toHaveURL(/\/buyer\/workspace$/)
    await expect(page.getByRole("heading", { level: 1, name: "Buyer workspace" })).toBeVisible()
    await expect.poll(() => strictCookieSeenOnSession).toBe(true)

    await page.getByLabel(/Canonical buyer Organisation ID/).fill(organisationId)
    await page.getByRole("button", { name: "Resolve buyer context" }).click()
    await expect(page.getByText("Buyer context verified")).toBeVisible()
    await expect.poll(() => strictCookieSeenOnContext).toBe(true)
    expect(submittedBody).toEqual({ organisationId, countryCode: "ZA", csrfToken })
    expect(submittedBody).not.toHaveProperty("tenant_id")
    expect(submittedBody).not.toHaveProperty("principal_id")
    expect(submittedBody).not.toHaveProperty("roles")
    await expect(page).not.toHaveURL(/\/account(?:\/|$)/)
  })

  test("renders a generic refusal when Trade denies buyer context", async ({ page }) => {
    await page.route("**/api/iam/session", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          csrfToken,
          expiresAt: Date.now() + 120_000,
        }),
      }),
    )
    await page.route("**/api/buyer/context", (route) =>
      route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({ code: "BUYER_NOT_AUTHORISED", secret: "private-upstream-detail" }),
      }),
    )
    await page.goto("/buyer/workspace")
    await page.getByLabel(/Canonical buyer Organisation ID/).fill(organisationId)
    await page.getByRole("button", { name: "Resolve buyer context" }).click()
    await expect(page.getByText(/Buyer context could not be verified/)).toBeVisible()
    await expect(page.locator("body")).not.toContainText(
      /BUYER_NOT_AUTHORISED|private-upstream-detail/,
    )
    await expect(page.getByRole("region", { name: "Resolved buyer context" })).toHaveCount(0)
  })
})
