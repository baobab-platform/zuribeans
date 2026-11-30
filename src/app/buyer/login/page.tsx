import type { Metadata } from "next"
import { JourneyAuth } from "@/components/auth/journey-auth"

export const metadata: Metadata = {
  title: "Buyer sign in",
  robots: { index: false, follow: false },
}

export default async function BuyerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const { error, next } = await searchParams
  return (
    <div className="space-y-8">
      <JourneyAuth requestedNext={next} journey="buyer" mode="login" error={error} />
      <section className="mx-auto max-w-xl border-t border-line pt-6">
        <p className="text-sm leading-6 text-muted">
          Baobab Identity is the platform identity path for buyer context. It is separate from a
          Medusa customer session; Trade must still verify your organisation membership and
          purchasing authority for each operation.
        </p>
        <form action="/api/iam/login" method="post" className="mt-5">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-control border border-ink px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            Continue with Baobab Identity
          </button>
        </form>
      </section>
    </div>
  )
}
