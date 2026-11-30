"use client"

import { useActionState } from "react"
import {
  resolveBuyerContextAction,
  type BuyerActionState,
} from "@/app/buyer/workspace/actions"

const initialState: BuyerActionState = { status: "idle" }

export function BuyerIdentityForm({ csrfToken }: { csrfToken: string }) {
  const [state, action, pending] = useActionState(resolveBuyerContextAction, initialState)

  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="csrfToken" value={csrfToken} />
      <label className="block text-sm font-semibold sm:col-span-2">
        Canonical buyer Organisation ID
        <input
          required
          name="organisationId"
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
          name="countryCode"
          defaultValue="ZA"
          className="mt-2 min-h-12 w-full rounded-control border border-line-strong bg-surface px-3"
        >
          <option value="ZA">South Africa</option>
          <option value="UG">Uganda</option>
        </select>
      </label>
      <div className="flex items-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Verifying…" : "Resolve buyer context"}
        </button>
      </div>
      {state.status === "signed-out" ? (
        <p role="status" aria-live="polite" className="text-sm text-muted sm:col-span-2">
          Your secure session is no longer available.{" "}
          <a href="/buyer/login" className="font-semibold underline underline-offset-4">
            Sign in again
          </a>
        </p>
      ) : null}
      {state.status === "unavailable" ? (
        <p role="status" aria-live="polite" className="text-sm text-muted sm:col-span-2">
          Identity or buyer services are temporarily unavailable. No buyer context was resolved.
          Please retry later.
        </p>
      ) : null}
      {state.status === "refused" ? (
        <p role="status" aria-live="polite" className="text-sm text-muted sm:col-span-2">
          Trade could not verify this buyer Organisation selection.
        </p>
      ) : null}
      {state.status === "invalid" ? (
        <p role="status" aria-live="polite" className="text-sm text-muted sm:col-span-2">
          The request could not be validated. Check the Organisation ID and try again.
        </p>
      ) : null}
      {state.status === "ready" ? (
        <section
          aria-label="Resolved buyer context"
          className="rounded-panel border border-line bg-surface-muted p-5 sm:col-span-2"
        >
          <h2 className="font-display text-xl">Buyer context verified</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Organisation</dt>
              <dd className="mt-1 break-all font-mono">{state.buyer.organisationId}</dd>
            </div>
            <div>
              <dt className="text-muted">Resolved market</dt>
              <dd className="mt-1 font-semibold">{state.buyer.marketId}</dd>
            </div>
            <div>
              <dt className="text-muted">Trade membership roles</dt>
              <dd className="mt-1">{state.buyer.roles.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted">Context valid until</dt>
              <dd className="mt-1">{new Date(state.buyer.expiresAt).toLocaleString()}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-6 text-muted">
            This short-lived context is not a grant to place orders, accept quotations, approve
            spend or move funds. Trade re-evaluates authority at each consequential operation.
          </p>
        </section>
      ) : null}
    </form>
  )
}
