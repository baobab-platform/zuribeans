import { BuyerIdentityForm } from "./identity-form"
import { readBuyerWorkspaceSession } from "@/lib/iam/buyer/workspace-session"

export async function BuyerIdentityWorkspace() {
  const session = await readBuyerWorkspaceSession()

  if (session.status === "signed-out") {
    return (
      <div className="space-y-4">
        <p className="text-sm leading-7 text-muted">
          Sign in with Baobab Identity to request a current buyer context. A Medusa customer session
          alone is not platform identity or purchasing authority.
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
      <div className="space-y-4">
        <p role="status" className="text-sm text-muted">
          We cannot verify your secure platform session right now. No buyer context is available.
        </p>
        <a
          href="/buyer/workspace"
          className="inline-flex min-h-11 items-center rounded-control border border-ink px-5 py-3 text-sm font-semibold text-ink"
        >
          Retry session check
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">Signed in with Baobab Identity</p>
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
      <BuyerIdentityForm csrfToken={session.csrfToken} />
      <p className="text-xs text-muted">
        Secure session valid until {new Date(session.expiresAt).toLocaleString()}. Refresh this page
        to recheck current identity before continuing.
      </p>
    </div>
  )
}
