import type { NextRequest } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Trade has not published an accepted buyer order-commit operation contract.
 * Keep this compatibility endpoint inert: no session lookup, credential use,
 * tracing export or network request is performed.
 */
export function POST(_request: NextRequest): Response {
  return new Response(null, {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  })
}
