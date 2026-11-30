"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"

type BuyerContext = { organisationId: string; marketId: string; roles: string[]; expiresAt: number }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const MAX_CONTEXT_TTL_MS = 60_000

export function BuyerIdentityWorkspace() {
  const [state, setState] = useState<"loading" | "signed-out" | "unavailable" | "ready">("loading")
  const [csrfToken, setCsrfToken] = useState<string | null>(null)
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null)
  const [retry, setRetry] = useState(0)
  const [organisationId, setOrganisationId] = useState("")
  const [countryCode, setCountryCode] = useState("ZA")
  const [buyer, setBuyer] = useState<BuyerContext | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const requestGeneration = useRef(0)
  const activeRequest = useRef<AbortController | null>(null)

  useEffect(() => {
    let active = true
    fetch("/api/iam/session", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (response.status === 401) {
          if (active) {
            setCsrfToken(null)
            setSessionExpiresAt(null)
            setBuyer(null)
            setState("signed-out")
          }
          return
        }
        if (!response.ok) throw new Error()
        const value = (await response.json()) as {
          authenticated?: boolean
          csrfToken?: string
          expiresAt?: number
        }
        if (
          value.authenticated !== true ||
          typeof value.csrfToken !== "string" ||
          !/^[A-Za-z0-9_-]{43}$/.test(value.csrfToken) ||
          typeof value.expiresAt !== "number" ||
          !Number.isFinite(value.expiresAt) ||
          value.expiresAt <= Date.now()
        )
          throw new Error()
        if (active) {
          setCsrfToken(value.csrfToken)
          setSessionExpiresAt(value.expiresAt)
          setState("ready")
        }
      })
      .catch(() => {
        if (active) {
          setCsrfToken(null)
          setSessionExpiresAt(null)
          setBuyer(null)
          setState("unavailable")
        }
      })
    return () => {
      active = false
      requestGeneration.current += 1
      activeRequest.current?.abort()
    }
  }, [retry])

  useEffect(() => {
    if (sessionExpiresAt === null) return
    const expireIfNeeded = () => {
      if (Date.now() < sessionExpiresAt) return
      requestGeneration.current += 1
      activeRequest.current?.abort()
      activeRequest.current = null
      setBuyer(null)
      setBusy(false)
      setCsrfToken(null)
      setSessionExpiresAt(null)
      setState("signed-out")
      setMessage("Your secure session has expired. Sign in again to continue.")
    }
    const timer = window.setTimeout(expireIfNeeded, Math.max(0, sessionExpiresAt - Date.now()))
    window.addEventListener("focus", expireIfNeeded)
    document.addEventListener("visibilitychange", expireIfNeeded)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("focus", expireIfNeeded)
      document.removeEventListener("visibilitychange", expireIfNeeded)
    }
  }, [sessionExpiresAt])

  useEffect(() => {
    if (!buyer) return
    const expireIfNeeded = () => {
      if (Date.now() < buyer.expiresAt) return
      setBuyer(null)
      setMessage(
        "The displayed buyer context expired. Resolve it again before relying on its summary.",
      )
    }
    const timer = window.setTimeout(expireIfNeeded, Math.max(0, buyer.expiresAt - Date.now()))
    window.addEventListener("focus", expireIfNeeded)
    document.addEventListener("visibilitychange", expireIfNeeded)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("focus", expireIfNeeded)
      document.removeEventListener("visibilitychange", expireIfNeeded)
    }
  }, [buyer])

  function invalidateSelection() {
    requestGeneration.current += 1
    activeRequest.current?.abort()
    activeRequest.current = null
    setBuyer(null)
    setBusy(false)
    setMessage(null)
  }

  async function resolveContext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!csrfToken || !UUID.test(organisationId)) {
      setMessage("Enter the canonical Organisation ID selected for this request.")
      return
    }
    requestGeneration.current += 1
    const generation = requestGeneration.current
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setBusy(true)
    setMessage(null)
    setBuyer(null)
    try {
      const response = await fetch("/api/buyer/context", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organisationId, countryCode, csrfToken }),
      })
      if (generation !== requestGeneration.current || controller.signal.aborted) return
      if (response.status === 401) {
        setBuyer(null)
        setCsrfToken(null)
        setSessionExpiresAt(null)
        setState("signed-out")
        setMessage("Your secure session is no longer available. Sign in again.")
        return
      }
      if (!response.ok) throw new Error()
      const payload = (await response.json()) as { buyer?: BuyerContext }
      const result = payload.buyer
      const now = Date.now()
      if (
        !result ||
        result.organisationId !== organisationId ||
        typeof result.marketId !== "string" ||
        result.marketId.length < 1 ||
        result.marketId.length > 128 ||
        !Array.isArray(result.roles) ||
        result.roles.length < 1 ||
        result.roles.length > 6 ||
        !result.roles.every(
          (role) => typeof role === "string" && role.length >= 1 && role.length <= 64,
        ) ||
        new Set(result.roles).size !== result.roles.length ||
        typeof result.expiresAt !== "number" ||
        !Number.isFinite(result.expiresAt) ||
        result.expiresAt <= now ||
        result.expiresAt > now + MAX_CONTEXT_TTL_MS
      )
        throw new Error()
      if (generation !== requestGeneration.current || controller.signal.aborted) return
      setBuyer(result)
      setMessage("Trade resolved a current buyer context for this selection.")
    } catch {
      if (generation === requestGeneration.current && !controller.signal.aborted) {
        setBuyer(null)
        setMessage(
          "Buyer context could not be verified. Check the Organisation selection or try again later.",
        )
      }
    } finally {
      if (generation === requestGeneration.current) {
        setBusy(false)
        activeRequest.current = null
      }
    }
  }

  if (state === "loading")
    return (
      <p role="status" className="text-sm text-muted">
        Checking your secure platform session…
      </p>
    )
  if (state === "signed-out")
    return (
      <div className="space-y-4">
        <p className="text-sm leading-7 text-muted">
          Sign in with Baobab Identity to request a current buyer context. A Medusa customer session
          alone is not platform identity or purchasing authority.
        </p>
        {message ? (
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {message}
          </p>
        ) : null}
        <a
          href="/buyer/login"
          className="inline-flex min-h-11 items-center rounded-control bg-ink px-5 py-3 text-sm font-semibold text-white"
        >
          Sign in
        </a>
      </div>
    )
  if (state === "unavailable")
    return (
      <div className="space-y-4">
        <p role="status" className="text-sm text-muted">
          We cannot verify your secure platform session right now. No buyer context is available.
        </p>
        <button
          type="button"
          onClick={() => {
            setState("loading")
            setRetry((value) => value + 1)
          }}
          className="inline-flex min-h-11 items-center rounded-control border border-ink px-5 py-3 text-sm font-semibold text-ink"
        >
          Retry session check
        </button>
      </div>
    )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">Signed in with Baobab Identity</p>
        <form action="/api/iam/logout" method="post">
          <input type="hidden" name="csrfToken" value={csrfToken ?? ""} />
          <button
            type="submit"
            className="text-sm font-semibold text-ink underline underline-offset-4"
          >
            Sign out
          </button>
        </form>
      </div>
      <form onSubmit={resolveContext} className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">
          Canonical buyer Organisation ID
          <input
            required
            value={organisationId}
            onChange={(event) => {
              invalidateSelection()
              setOrganisationId(event.target.value.trim().toLowerCase())
            }}
            autoComplete="off"
            spellCheck={false}
            className="mt-2 min-h-12 w-full rounded-control border border-line-strong bg-surface px-3 font-mono text-sm"
            placeholder="UUID supplied by your buyer administrator"
          />
          <span className="mt-2 block text-xs font-normal text-muted">
            This is a selection request only. Trade resolves and verifies membership independently.
          </span>
        </label>
        <label className="block text-sm font-semibold">
          Requested market
          <select
            value={countryCode}
            onChange={(event) => {
              invalidateSelection()
              setCountryCode(event.target.value)
            }}
            className="mt-2 min-h-12 w-full rounded-control border border-line-strong bg-surface px-3"
          >
            <option value="ZA">South Africa</option>
            <option value="UG">Uganda</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Verifying…" : "Resolve buyer context"}
          </button>
        </div>
      </form>
      {message ? (
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {message}
        </p>
      ) : null}
      {buyer ? (
        <section
          aria-label="Resolved buyer context"
          className="rounded-panel border border-line bg-surface-muted p-5"
        >
          <h2 className="font-display text-xl">Buyer context verified</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Organisation</dt>
              <dd className="mt-1 break-all font-mono">{buyer.organisationId}</dd>
            </div>
            <div>
              <dt className="text-muted">Resolved market</dt>
              <dd className="mt-1 font-semibold">{buyer.marketId}</dd>
            </div>
            <div>
              <dt className="text-muted">Trade membership roles</dt>
              <dd className="mt-1">{buyer.roles.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted">Context valid until</dt>
              <dd className="mt-1">{new Date(buyer.expiresAt).toLocaleString()}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-6 text-muted">
            This short-lived context is not a grant to place orders, accept quotations, approve
            spend or move funds. Trade re-evaluates authority at each consequential operation.
          </p>
        </section>
      ) : null}
    </div>
  )
}
