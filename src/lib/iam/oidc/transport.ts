import "server-only"
import { AuthenticationDenied, UpstreamUnavailable, secureUrl } from "./settings"
import { withBffCredentialedHttpSpan } from "@/lib/observability/w3c"

/** Count decoded bytes through completion, including peers that stall after headers.
 * Cancellation is fire-and-forget: an uncooperative peer cannot delay cleanup.
 */
export async function limitedBody(
  body: ReadableStream<Uint8Array> | null,
  signal: AbortSignal,
  limit = 65536,
): Promise<Uint8Array> {
  if (!body) throw new AuthenticationDenied()
  const reader = body.getReader()
  let abort: (() => void) | undefined
  const deadline = new Promise<never>((_, reject) => {
    abort = () => {
      void reader.cancel().catch(() => undefined)
      reject(new AuthenticationDenied())
    }
    signal.addEventListener("abort", abort, { once: true })
    if (signal.aborted) abort()
  })
  try {
    const chunks: Uint8Array[] = []
    let length = 0
    while (true) {
      const part = await Promise.race([reader.read(), deadline])
      if (part.done) break
      length += part.value.byteLength
      if (length > limit) throw new AuthenticationDenied()
      chunks.push(part.value)
    }
    signal.throwIfAborted()
    return Buffer.concat(chunks, length)
  } finally {
    if (abort) signal.removeEventListener("abort", abort)
    void reader.cancel().catch(() => undefined)
  }
}

/** Exact endpoint allowlist applies before any credential is obtained or sent.
 * A network/timeout/429/5xx failure is transient unavailability; a rejected
 * credential, redirect, malformed response or wrong content type is denial.
 */
export function credentialFetch(
  endpoints: readonly string[],
  fetcher: typeof fetch = fetch,
): typeof fetch {
  return async (input, init) => {
    let url: string
    try {
      url = secureUrl(String(input)).href
      if (!endpoints.includes(url) || process.env.NODE_TLS_REJECT_UNAUTHORIZED === "0")
        throw new Error()
    } catch {
      throw new AuthenticationDenied()
    }
    const timeout = AbortSignal.timeout(5000)
    const signal = AbortSignal.any([timeout, ...(init?.signal ? [init.signal] : [])])
    let response: Response
    try {
      // One actual allowlisted outbound request owns one exported client span.
      const traceResponse = await withBffCredentialedHttpSpan(async (traceparent) => {
        const headers = new Headers(init?.headers)
        if (traceparent) headers.set("traceparent", traceparent)
        return fetcher(url, {
          ...init,
          headers,
          cache: "no-store",
          redirect: "error",
          signal,
        })
      })
      response = traceResponse
    } catch {
      throw new UpstreamUnavailable()
    }
    if (response.status === 429 || response.status >= 500) throw new UpstreamUnavailable()
    if (
      !response.ok ||
      !/^application\/(?:json|jwk-set\+json)(?:;|$)/i.test(
        response.headers.get("content-type") ?? "",
      )
    )
      throw new AuthenticationDenied()
    let bytes: Uint8Array
    try {
      bytes = await limitedBody(response.body, signal)
    } catch {
      if (timeout.aborted) throw new UpstreamUnavailable()
      throw new AuthenticationDenied()
    }
    return new Response(Buffer.from(bytes), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    })
  }
}

export async function fetchJson(
  url: string,
  init: RequestInit,
  fetcher: typeof fetch = fetch,
): Promise<unknown> {
  try {
    const response = await credentialFetch([url], fetcher)(url, init)
    return JSON.parse(await response.text())
  } catch (error) {
    if (error instanceof UpstreamUnavailable) throw error
    throw new AuthenticationDenied()
  }
}
