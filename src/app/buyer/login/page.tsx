import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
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
    <JourneyAuth
      requestedNext={next}
      journey="buyer"
      mode="login"
      error={error}
      additionalAction={
        <form action="/api/iam/login" method="post">
          <Button type="submit" size="lg" variant="outline" className="w-full">
            Continue with Baobab Identity
          </Button>
        </form>
      }
    />
  )
}
