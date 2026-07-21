import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard-shell"
import { APP_ROUTES } from "@/lib/routes"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getDashboardData } from "@/lib/supabase-data"

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(APP_ROUTES.login)
  }

  const dashboardData = await getDashboardData()

  return (
    <DashboardShell
      applications={dashboardData.applications}
      property={dashboardData.property}
      source={dashboardData.source}
      userEmail={user.email ?? "Conta"}
    />
  )
}
