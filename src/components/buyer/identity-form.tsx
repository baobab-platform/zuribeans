import type { BuyerSelection } from "@/lib/iam/buyer/handoff"

export function BuyerIdentityForm({
  csrfToken,
  selection,
}: {
  csrfToken: string
  selection: BuyerSelection | null
}) {
  return (
    <form
      action="/api/buyer/workspace/resolve"
      method="post"
      className="grid gap-5 sm:grid-cols-2"
    >
      <input type="hidden" name="csrfToken" value={csrfToken} />
      <label className="block text-sm font-semibold text-ink sm:col-span-2">
        Canonical buyer Organisation ID
        <input
          name="organisationId"
          type="text"
          required
          autoComplete="off"
          spellCheck={false}
          defaultValue={selection?.organisationId ?? ""}
          placeholder="Organisation UUID"
          className="mt-2 min-h-12 w-full rounded-control border border-line-strong bg-surface px-3 font-mono text-sm text-ink"
        />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Market
        <select
          name="countryCode"
          required
          defaultValue={selection?.countryCode ?? ""}
          className="mt-2 min-h-12 w-full rounded-control border border-line-strong bg-surface px-3 text-sm text-ink"
        >
          <option value="" disabled>
            Select a market
          </option>
          <option value="ZA">South Africa (ZA)</option>
          <option value="UG">Uganda (UG)</option>
        </select>
      </label>
      <div className="flex items-end">
        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          Resolve buyer context
        </button>
      </div>
    </form>
  )
}
