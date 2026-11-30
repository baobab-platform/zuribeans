import "server-only"

import { cookies } from "next/headers"
import { SESSION } from "../oidc/handlers"
import { requireCurrentIamSession } from "../oidc/authority"
import { AuthenticationDenied, UpstreamUnavailable, readAuthSettings } from "../oidc/settings"
import {
  BUYER_WORKSPACE_SELECTION_COOKIE,
  BuyerContextRefused,
  buyerSelection,
  readBuyerHandoffSettings,
  resolveBuyerHandoff,
  type BuyerSelection,
} from "./handoff"
import { createConfidentialStoreFromEnv } from "../store/redis-backend"

const OPAQUE_HANDLE = /^[A-Za-z0-9_-]{43}$/

export type BuyerWorkspaceSession =
  | { status: "signed-out" }
  | { status: "unavailable" }
  | { status: "ready"; csrfToken: string; expiresAt: number }

/** Server-render the buyer entry state from the confidential BFF session.
 * The access token and session record never cross the React Server Component boundary.
 */
export async function readBuyerWorkspaceSession(): Promise<BuyerWorkspaceSession> {
  try {
    const settings = readAuthSettings()
    const store = createConfidentialStoreFromEnv()
    if (!settings || !store) return { status: "unavailable" }

    const handle = (await cookies()).get(SESSION)?.value
    if (!handle || !OPAQUE_HANDLE.test(handle)) return { status: "signed-out" }

    const session = await store.readSession(handle)
    if (!session) return { status: "signed-out" }

    const current = await requireCurrentIamSession(session, settings)
    return {
      status: "ready",
      csrfToken: session.csrfToken,
      expiresAt: current.expiresAt,
    }
  } catch (error) {
    if (error instanceof AuthenticationDenied) return { status: "signed-out" }
    return { status: "unavailable" }
  }
}


export type BuyerWorkspaceContext =
  | { status: "ready"; buyer: Awaited<ReturnType<typeof resolveBuyerHandoff>> }
  | { status: "signed-out" }
  | { status: "refused" }
  | { status: "unavailable" }

export async function readBuyerWorkspaceSelection(): Promise<BuyerSelection | null> {
  const raw = (await cookies()).get(BUYER_WORKSPACE_SELECTION_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = buyerSelection.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export async function resolveBuyerWorkspaceSelection(
  selection: BuyerSelection,
): Promise<BuyerWorkspaceContext> {
  const settings = readAuthSettings()
  const store = createConfidentialStoreFromEnv()
  if (!settings || !store) return { status: "unavailable" }

  const handle = (await cookies()).get(SESSION)?.value
  if (!handle || !OPAQUE_HANDLE.test(handle)) return { status: "signed-out" }

  const session = await store.readSession(handle)
  if (!session) return { status: "signed-out" }

  let target
  try {
    target = readBuyerHandoffSettings()
  } catch {
    return { status: "unavailable" }
  }
  if (!target) return { status: "unavailable" }

  try {
    const buyer = await resolveBuyerHandoff(session, settings, target, selection)
    return { status: "ready", buyer }
  } catch (error) {
    if (error instanceof BuyerContextRefused) return { status: "refused" }
    if (error instanceof AuthenticationDenied) return { status: "signed-out" }
    if (error instanceof UpstreamUnavailable) return { status: "unavailable" }
    return { status: "unavailable" }
  }
}
