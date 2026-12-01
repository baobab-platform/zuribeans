import type { Metadata } from "next"
import { JourneyAuth } from "@/components/auth/journey-auth"
import { Button } from "@/components/ui/button"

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
    <JourneyAuth
      requestedNext={next}
      journey="buyer"
      mode="login"
      error={error}
      additionalAction={
        <>
          <p className="text-xs leading-5 text-muted">
            Platform identity is separate from your trading account session. Trade rechecks buyer
            membership and purchasing authority for each operation.
          </p>
          <form action="/api/iam/login" method="post" className="mt-3">
            <Button type="submit" size="lg" variant="outline" className="w-full">
              Continue with Baobab Identity
            </Button>
          </form>
        </>
      }
    />
  )
}
