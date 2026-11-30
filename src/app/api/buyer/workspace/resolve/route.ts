import { timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import {
  BUYER_WORKSPACE_SELECTION_COOKIE,
  buyerSelection,
} from "@/lib/iam/buyer/handoff"
import { SESSION } from "@/lib/iam/oidc/handlers"
import { readAuthSettings } from "@/lib/iam/oidc/settings"
import { createConfidentialStoreFromEnv } from "@/lib/iam/store/redis-backend"
import { OPAQUE_HANDLE } from "@/lib/iam/store/confidential-store"

const ALLOWED_FIELDS = new Set(["csrfToken", "organisationId", "countryCode"])

function redirectToWorkspace(request: NextRequest, status: string): NextResponse {
  const response = NextResponse.redirect(
    new URL(`/buyer/workspace?status=${encodeURIComponent(status)}`, request.url),
    303,
  )
  response.headers.set("Cache-Control", "private, no-store")
  response.headers.set("Referrer-Policy", "no-referrer")
  return response
}

function clearSelection(response: NextResponse): void {
  response.cookies.set(BUYER_WORKSPACE_SELECTION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  })
}

function one(form: FormData, name: string): string | null {
  const values = form.getAll(name)
  return values.length === 1 && typeof values[0] === "string" ? values[0] : null
}

/**
 * Stores only a short-lived buyer selection hint. It does not create or grant
 * buyer authority; the workspace re-resolves the selection through IAM, CP and
 * Trade on the next server render.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  let settings
  try {
    settings = readAuthSettings()
  } catch {
    return redirectToWorkspace(request, "unavailable")
  }
  if (!settings) return redirectToWorkspace(request, "unavailable")

  const origin = request.headers.get("origin")
  const fetchSite = request.headers.get("sec-fetch-site")
  if (
    origin !== settings.origin ||
    (fetchSite !== null && fetchSite !== "same-origin" && fetchSite !== "none")
  ) {
    return redirectToWorkspace(request, "invalid")
  }

  const handle = request.cookies.get(SESSION)?.value
  if (!handle || !OPAQUE_HANDLE.test(handle)) {
    return redirectToWorkspace(request, "signed-out")
  }

  let store
  try {
    store = createConfidentialStoreFromEnv()
  } catch {
    return redirectToWorkspace(request, "unavailable")
  }
  if (!store) return redirectToWorkspace(request, "unavailable")

  let session
  try {
    session = await store.readSession(handle)
  } catch {
    return redirectToWorkspace(request, "unavailable")
  }
  if (!session) return redirectToWorkspace(request, "signed-out")

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return redirectToWorkspace(request, "invalid")
  }

  if ([...form.keys()].some((key) => !ALLOWED_FIELDS.has(key))) {
    return redirectToWorkspace(request, "invalid")
  }

  const csrfToken = one(form, "csrfToken")
  if (
    !csrfToken ||
    !OPAQUE_HANDLE.test(csrfToken) ||
    !OPAQUE_HANDLE.test(session.csrfToken) ||
    csrfToken.length !== session.csrfToken.length ||
    !timingSafeEqual(Buffer.from(csrfToken), Buffer.from(session.csrfToken))
  ) {
    return redirectToWorkspace(request, "invalid")
  }

  const selection = buyerSelection.safeParse({
    organisationId: one(form, "organisationId"),
    countryCode: one(form, "countryCode"),
  })
  if (!selection.success) {
    const response = redirectToWorkspace(request, "invalid")
    clearSelection(response)
    return response
  }

  const response = redirectToWorkspace(request, "selected")
  response.cookies.set(BUYER_WORKSPACE_SELECTION_COOKIE, JSON.stringify(selection.data), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 60,
  })
  return response
}
