import type { Metadata } from "next"
import { BuyerIdentityWorkspace } from "@/components/buyer/identity-workspace"

export const metadata: Metadata = {
  title: "Buyer workspace",
  robots: { index: false, follow: false },
}

export default async function BuyerIdentityWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  return (
    <main className="page-container max-w-4xl py-12">
      <p className="eyebrow">Platform identity / buyer context</p>
      <h1 className="mt-4 font-display text-4xl">Buyer workspace</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Resolve your current Trade buyer context for an explicitly selected Organisation and market.
        Identity, membership and purchasing authority are evaluated by their canonical owners, not
        by this estate.
      </p>
      <section className="mt-9 rounded-panel border border-line bg-surface p-6 sm:p-8">
        <BuyerIdentityWorkspace status={status} />
      </section>
    </main>
  )
}
