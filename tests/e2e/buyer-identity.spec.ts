import { expect, test } from "@playwright/test"

/**
 * The browser exercises the real Next route handlers and rendered estate UI.
 * The BFF is intentionally disabled in CI: successful OIDC and Trade exchange
 * paths are tested by oidc.test.ts and handoff.test.ts with synthetic peers,
 * not by replacing the application routes with browser-side fixtures.
 */
test("buyer identity entry uses real handlers and fails closed while BFF is disabled", async ({
  page,
}) => {
  await page.goto("/buyer/login")
  await expect(
    page.getByRole("button", { name: "Continue with Baobab Identity" }),
  ).toBeVisible()

  const loginResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/iam/login") && response.request().method() === "POST",
  )
  await page.getByRole("button", { name: "Continue with Baobab Identity" }).click()
  const loginResponse = await loginResponsePromise
  expect(loginResponse.status()).toBe(404)
  expect(await loginResponse.json()).toEqual({
    code: "AUTHENTICATION_UNAVAILABLE_OR_DENIED",
  })
  expect(loginResponse.headers()["cache-control"]).toContain("no-store")

  await page.goto("/buyer/workspace")
  await expect(
    page.getByRole("heading", { level: 1, name: "Buyer workspace" }),
  ).toBeVisible()
  await expect(
    page.getByText(/secure identity session is temporarily unavailable/i),
  ).toBeVisible()
  await expect(page.locator('form[action="/api/buyer/workspace/resolve"]')).toHaveCount(0)

  const selectionResponse = await page.request.post("/api/buyer/workspace/resolve", {
    form: {
      csrfToken: "c".repeat(43),
      organisationId: "019a0915-a8c0-7000-8000-00000000a001",
      countryCode: "UG",
    },
    headers: {
      origin: "http://127.0.0.1:3000",
      "sec-fetch-site": "same-origin",
    },
    maxRedirects: 0,
  })
  expect(selectionResponse.status()).toBe(303)
  const location = new URL(selectionResponse.headers()["location"] ?? "")
  expect(location.pathname).toBe("/buyer/workspace")
  expect(location.searchParams.get("status")).toBe("unavailable")
  expect(selectionResponse.headers()["set-cookie"] ?? "").not.toContain(
    "zb_buyer_workspace_selection",
  )
})
