import "server-only"

import { cookies } from "next/headers"
import { SESSION } from "../oidc/handlers"
import { requireCurrentIamSession } from "../oidc/authority"
import { AuthenticationDenied, readAuthSettings } from "../oidc/settings"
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
