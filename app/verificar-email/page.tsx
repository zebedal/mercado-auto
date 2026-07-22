import type { Metadata } from "next"

import { CheckEmailShell } from "@/components/check-email-shell"
import { APP_ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  title: "Confirme o email — CasaPronta",
  description: "Confirme o email para ativar a sua área de cliente na CasaPronta.",
}

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams?: Promise<{ email?: string; next?: string; sentAt?: string }>
}) {
  const params = await searchParams
  const next = params?.next?.startsWith("/") ? params.next : APP_ROUTES.dashboard
  const sentAt = Number(params?.sentAt ?? 0)
  const elapsedSeconds = Number.isFinite(sentAt) && sentAt > 0 ? Math.floor((Date.now() - sentAt) / 1000) : 60
  const initialCooldownSeconds = Math.max(0, 60 - elapsedSeconds)

  return <CheckEmailShell email={params?.email ?? ""} initialCooldownSeconds={initialCooldownSeconds} next={next} />
}
