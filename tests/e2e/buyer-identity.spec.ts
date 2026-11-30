import { expect, test } from "@playwright/test"

const csrfToken = "c".repeat(43)
const sessionHandle = "s".repeat(43)
const organisationId = "019a0915-a8c0-7000-8000-00000000a001"
const sessionCookie = `__Host-zb-iam-session=${sessionHandle}; Path=/; Secure; HttpOnly; SameSite=Strict`

const workspaceForm = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Buyer workspace</title></head>
  <body>
    <h1>Buyer workspace</h1>
    <form action="/api/buyer/workspace/resolve" method="post">
      <input type="hidden" name="csrfToken" value="${csrfToken}">
      <label>Canonical buyer Organisation ID
        <input name="organisationId" required value="">
      </label>
      <label>Market
        <select name="countryCode" required>
          <option value="">Select a market</option>
          <option value="ZA">South Africa (ZA)</option>
          <option value="UG">Uganda (UG)</option>
        </select>
      </label>
      <button type="submit">Resolve buyer context</button>
    </form>
  </body>
</html>`

test("buyer workspace browser form sends only a selection hint and CSRF token", async ({
  page,
}) => {
  let sessionCookieSeen = false
  const submitted: { body: URLSearchParams | null } = { body: null }

  await page.route("**/buyer/workspace**", async (route) => {
    const request = route.request()
    sessionCookieSeen = (request.headers().cookie ?? "").includes(
      `__Host-zb-iam-session=${sessionHandle}`,
    )
    if (request.method() === "GET" && request.url().includes("status=selected")) {
      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body: workspaceForm.replace("</form>", "</form><p>Buyer context verified</p>"),
      })
      return
    }
    if (request.method() === "GET") {
      await route.fulfill({ status: 200, contentType: "text/html", body: workspaceForm })
      return
    }
    await route.continue()
  })

  await page.route("**/api/buyer/workspace/resolve", async (route) => {
    const request = route.request()
    sessionCookieSeen = (request.headers().cookie ?? "").includes(
      `__Host-zb-iam-session=${sessionHandle}`,
    )
    submitted.body = new URLSearchParams(request.postData() ?? "")
    await route.fulfill({
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "set-cookie":
          "zb_buyer_workspace_selection=%7B%22organisationId%22%3A%22" +
          organisationId +
          "%22%2C%22countryCode%22%3A%22UG%22%7D; Path=/; Max-Age=60; Secure; HttpOnly; SameSite=Strict",
      },
      body:
        '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=/buyer/workspace?status=selected"></head>' +
        "<body>Resolving buyer context</body></html>",
    })
  })

  await page.route("**/api/iam/login", (route) =>
    route.fulfill({
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
      body:
        '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=https://iam.example.test/authorize?client_id=synthetic"></head>' +
        "<body>Redirecting to Baobab Identity</body></html>",
    }),
  )
  await page.route("https://iam.example.test/**", (route) =>
    route.fulfill({
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
      body:
        '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=http://127.0.0.1:3000/api/iam/callback?code=synthetic&amp;state=synthetic"></head>' +
        "<body>Returning from Baobab Identity</body></html>",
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
      body:
        '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=/buyer/workspace"></head>' +
        "<body>Completing sign-in</body></html>",
    }),
  )

  await page.goto("/buyer/login")
  await page.getByRole("button", { name: "Continue with Baobab Identity" }).click()
  await expect(page).toHaveURL(/\/buyer\/workspace$/)
  await page.getByLabel(/Canonical buyer Organisation ID/).fill(organisationId)
  await page.getByLabel("Market").selectOption("UG")
  await page.getByRole("button", { name: "Resolve buyer context" }).click()
  await expect(page).toHaveURL(/status=selected/)
  await expect(page.getByText("Buyer context verified")).toBeVisible()

  expect(sessionCookieSeen).toBe(true)
  expect(submitted.body?.get("organisationId")).toBe(organisationId)
  expect(submitted.body?.get("countryCode")).toBe("UG")
  expect(submitted.body?.get("csrfToken")).toBe(csrfToken)
  expect([...submitted.body!.keys()].sort()).toEqual(["countryCode", "csrfToken", "organisationId"])
})
