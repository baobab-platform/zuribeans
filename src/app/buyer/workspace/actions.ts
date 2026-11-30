"use server"

import { timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { SESSION } from "@/lib/iam/oidc/handlers"
import {
  AuthenticationDenied,
  UpstreamUnavailable,
  readAuthSettings,
} from "@/lib/iam/oidc/settings"
import { createConfidentialStoreFromEnv } from "@/lib/iam/store/redis-backend"
import {
  BuyerContextRefused,
  buyerSelection,
  readBuyerHandoffSettings,
  resolveBuyerHandoff,
} from "@/lib/iam/buyer/handoff"

const OPAQUE_HANDLE = /^[A-Za-z0-9_-]{43}$/

export type BuyerContextSummary = {
  organisationId: string
  marketId: string
  roles: string[]
  expiresAt: number
}

export type BuyerActionState =
  | { status: "idle" }
  | { status: "ready"; buyer: BuyerContextSummary }
  | { status: "signed-out" }
  | { status: "unavailable" }
  | { status: "refused" }
  | { status: "invalid" }

export async function resolveBuyerContextAction(
  previousState: BuyerActionState,
  formData: FormData,
): Promise<BuyerActionState> {
  void previousState
  try {
    const settings = readAuthSettings()
    const store = createConfidentialStoreFromEnv()
    if (!settings || !store) return { status: "unavailable" }

    const requestHeaders = await headers()
    if (
      requestHeaders.get("origin") !== settings.origin ||
      ![null, "same-origin"].includes(requestHeaders.get("sec-fetch-site"))
    )
      return { status: "invalid" }

    const one = (name: string) => {
      const values = formData.getAll(name)
      return values.length === 1 && typeof values[0] === "string" ? values[0] : null
    }
    const handle = (await cookies()).get(SESSION)?.value
    if (!handle || !OPAQUE_HANDLE.test(handle)) return { status: "signed-out" }

    const session = await store.readSession(handle)
    if (!session) return { status: "signed-out" }

    const csrfToken = one("csrfToken")
    if (
      !csrfToken ||
      !OPAQUE_HANDLE.test(csrfToken) ||
      !timingSafeEqual(Buffer.from(csrfToken), Buffer.from(session.csrfToken))
    )
      return { status: "invalid" }

    const selection = buyerSelection.safeParse({
      organisationId: one("organisationId"),
      countryCode: one("countryCode"),
    })
    if (!selection.success) return { status: "invalid" }

    const target = readBuyerHandoffSettings()
    if (!target) return { status: "unavailable" }

    const buyer = await resolveBuyerHandoff(session, settings, target, selection.data)
    return { status: "ready", buyer }
  } catch (error) {
    if (error instanceof BuyerContextRefused) return { status: "refused" }
    if (error instanceof UpstreamUnavailable) return { status: "unavailable" }
    if (error instanceof AuthenticationDenied) return { status: "signed-out" }
    return { status: "unavailable" }
  }
}
