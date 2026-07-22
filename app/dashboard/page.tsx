import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard-shell"
import { APP_ROUTES } from "@/lib/routes"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getOwnerDashboardData } from "@/lib/supabase-data"

export default async function DashboardPage({
  searchParams
}: {
  searchParams?: Promise<{ imovel?: string; published?: string }>
}) {
  const resolvedSearchParams = await searchParams
  const supabase = await createServerSupabaseClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(APP_ROUTES.login)
  }

  const { data: organizationId, error: organizationError } = await supabase.rpc("ensure_owner_organization")
  const dashboardData = organizationId
    ? await getOwnerDashboardData(supabase, organizationId)
    : {
        applications: [],
        error: organizationError?.message ?? "Não foi possível preparar a sua área de cliente.",
        properties: [],
        source: "supabase" as const,
      }
  const initialToast =
    resolvedSearchParams?.published === "1" ? "property-published" : null

  return (
    <DashboardShell
      initialSelectedPropertyId={resolvedSearchParams?.imovel ?? null}
      initialToast={initialToast}
      applications={dashboardData.applications}
      dataError={dashboardData.error}
      properties={dashboardData.properties}
    />
  )
}
