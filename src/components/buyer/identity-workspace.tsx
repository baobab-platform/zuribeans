import { BuyerIdentityForm } from "./identity-form"
import {
  readBuyerWorkspaceSelection,
  readBuyerWorkspaceSession,
  resolveBuyerWorkspaceSelection,
} from "@/lib/iam/buyer/workspace-session"

export async function BuyerIdentityWorkspace({ status }: { status?: string }) {
  const session = await readBuyerWorkspaceSession()

  if (session.status === "signed-out") {
    return (
      <div className="space-y-4">
        <p className="text-sm leading-7 text-muted">
          Sign in with Baobab Identity to resolve a buyer context. This is separate from the
          Medusa customer session.
        </p>
        <a
          href="/buyer/login"
          className="inline-flex min-h-11 items-center rounded-control bg-ink px-5 py-3 text-sm font-semibold text-white"
        >
          Sign in
        </a>
      </div>
    )
  }

  if (session.status === "unavailable") {
    return (
      <p className="text-sm leading-7 text-muted">
        The secure identity session is temporarily unavailable. No buyer context has been
        established.
      </p>
    )
  }

  const selection = await readBuyerWorkspaceSelection()
  const context = selection ? await resolveBuyerWorkspaceSelection(selection) : null
  const statusMessage =
    status === "invalid"
      ? "The buyer selection could not be validated. Check the Organisation ID and market, then try again."
      : status === "unavailable"
        ? "The identity or buyer services are temporarily unavailable. No buyer context has been established."
        : status === "signed-out"
          ? "Your identity session is no longer current. Sign in again."
          : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">Signed in with Baobab Identity</p>
          <p className="text-xs text-muted">
            Session expires {new Date(session.expiresAt).toLocaleString()}
          </p>
        </div>
        <form action="/api/iam/logout" method="post">
          <input type="hidden" name="csrfToken" value={session.csrfToken} />
          <button
            type="submit"
            className="text-sm font-semibold text-ink underline underline-offset-4"
          >
            Sign out
          </button>
        </form>
      </div>

      <BuyerIdentityForm csrfToken={session.csrfToken} selection={selection} />

      {statusMessage ? (
        <p role="alert" className="text-sm leading-7 text-muted">
          {statusMessage}
        </p>
      ) : null}

      {context?.status === "ready" ? (
        <section
          className="rounded-panel border border-line bg-surface-muted p-5"
          aria-label="Resolved buyer context"
          role="region"
        >
          <p className="font-display text-xl">Buyer context verified</p>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase text-muted">Organisation</dt>
              <dd className="mt-1 break-all font-mono text-sm">{context.buyer.organisationId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-muted">Market</dt>
              <dd className="mt-1 text-sm">{context.buyer.marketId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-muted">Verified roles</dt>
              <dd className="mt-1 text-sm">{context.buyer.roles.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-muted">Context expires</dt>
              <dd className="mt-1 text-sm">
                {new Date(context.buyer.expiresAt).toLocaleString()}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-6 text-muted">
            This context is short-lived and does not grant purchase or commitment authority.
            Trade rechecks authority at each commercial operation.
          </p>
        </section>
      ) : null}

      {context?.status === "refused" ? (
        <p role="alert" className="text-sm leading-7 text-muted">
          Trade could not verify this buyer Organisation and market selection. No buyer context has
          been established.
        </p>
      ) : null}

      {context?.status === "signed-out" ? (
        <p role="alert" className="text-sm leading-7 text-muted">
          Your identity session is no longer current. Sign in again before resolving buyer context.
        </p>
      ) : null}

      {context?.status === "unavailable" ? (
        <p role="alert" className="text-sm leading-7 text-muted">
          The identity or buyer services are temporarily unavailable. No buyer context has been
          established.
        </p>
      ) : null}
    </div>
  )
}
