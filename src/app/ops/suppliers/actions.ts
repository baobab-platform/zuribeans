"use server"

import { redirect } from "next/navigation"
import { timingSafeEqual } from "node:crypto"
import { getSupplierAdminEnvironment } from "@/lib/configuration/environment"
import {
  addSupplierDocumentReference,
  setCapabilityVerification,
  setCertificationVerification,
  setErpProjectionStatus,
  transitionSupplierStatus,
} from "@/lib/supplier/repository"
import { requestErpBusinessPartnerProjection } from "@/lib/supplier/erp-projection"
import type { SupplierStatus } from "@/lib/supplier/lifecycle"
import { OPS_STAFF_ACTOR } from "@/lib/auth/ops-actor"
import {
  clearOpsSessionCookie,
  isOpsAuthenticated,
  setOpsSessionCookie,
} from "@/lib/auth/ops-session"

export async function opsLoginAction(formData: FormData): Promise<void> {
  const key = formData.get("apiKey")?.toString() ?? ""
  const { SUPPLIER_ADMIN_API_KEY } = getSupplierAdminEnvironment()
  const a = Buffer.from(key)
  const b = Buffer.from(SUPPLIER_ADMIN_API_KEY)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    redirect("/ops/suppliers?error=unauthorized")
  }
  await setOpsSessionCookie(key)
  redirect("/ops/suppliers")
}

export async function opsLogoutAction(): Promise<void> {
  await clearOpsSessionCookie()
  redirect("/ops/suppliers")
}

export async function opsTransitionAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  const status = formData.get("status")?.toString() as SupplierStatus | undefined
  const reason = formData.get("reason")?.toString()

  if (!id || !status) redirect("/ops/suppliers?error=invalid")

  try {
    await transitionSupplierStatus({
      supplierOrganisationId: id,
      toStatus: status,
      actor: OPS_STAFF_ACTOR,
      reason,
    })
  } catch {
    redirect(`/ops/suppliers/${id}?error=transition`)
  }
  redirect(`/ops/suppliers/${id}`)
}

export async function opsDocumentRefAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  const kind = formData.get("kind")?.toString()
  const label = formData.get("label")?.toString()
  const externalReference = formData.get("externalReference")?.toString()

  if (!id || !kind || !label) redirect(`/ops/suppliers/${id}?error=invalid`)

  await addSupplierDocumentReference({
    supplierOrganisationId: id,
    kind,
    label,
    externalReference,
    recordedBy: OPS_STAFF_ACTOR,
  })
  redirect(`/ops/suppliers/${id}`)
}

export async function opsErpReadyAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  if (!id) redirect("/ops/suppliers?error=invalid")

  try {
    await setErpProjectionStatus({
      supplierOrganisationId: id,
      status: "READY",
      actor: OPS_STAFF_ACTOR,
    })
  } catch {
    redirect(`/ops/suppliers/${id}?error=erp`)
  }
  redirect(`/ops/suppliers/${id}`)
}

/** READY/FAILED → PENDING → PROJECTED | FAILED via baobab-erp (ADR-ERP-021). */
export async function opsErpProjectAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  if (!id) redirect("/ops/suppliers?error=invalid")

  const result = await requestErpBusinessPartnerProjection({
    supplierOrganisationId: id,
    actor: OPS_STAFF_ACTOR,
  })

  if (!result.ok) {
    const code =
      result.error === "erp_not_configured"
        ? "erp_config"
        : result.error === "missing_canonical"
          ? "erp_canonical"
          : result.error === "not_ready"
            ? "erp"
            : "erp_project"
    redirect(`/ops/suppliers/${id}?error=${code}`)
  }

  redirect(`/ops/suppliers/${id}`)
}

export async function opsVerifyCapabilityAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  const capabilityId = formData.get("capabilityId")?.toString()
  const outcome = formData.get("outcome")?.toString()

  if (!id || !capabilityId || (outcome !== "verified" && outcome !== "rejected")) {
    redirect(`/ops/suppliers/${id}?error=invalid`)
  }

  const row = await setCapabilityVerification({
    supplierOrganisationId: id,
    capabilityId,
    status: outcome,
    verifiedBy: OPS_STAFF_ACTOR,
  })
  if (!row) redirect(`/ops/suppliers/${id}?error=not_found`)
  redirect(`/ops/suppliers/${id}`)
}

export async function opsVerifyCertificationAction(formData: FormData): Promise<void> {
  if (!(await isOpsAuthenticated())) redirect("/ops/suppliers?error=unauthorized")

  const id = formData.get("id")?.toString()
  const certificationId = formData.get("certificationId")?.toString()
  const outcome = formData.get("outcome")?.toString()

  if (!id || !certificationId || (outcome !== "verified" && outcome !== "rejected")) {
    redirect(`/ops/suppliers/${id}?error=invalid`)
  }

  const row = await setCertificationVerification({
    supplierOrganisationId: id,
    certificationId,
    status: outcome,
    verifiedBy: OPS_STAFF_ACTOR,
  })
  if (!row) redirect(`/ops/suppliers/${id}?error=not_found`)
  redirect(`/ops/suppliers/${id}`)
}
