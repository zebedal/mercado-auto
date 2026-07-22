import { redirect } from "next/navigation"

import { NewPropertyForm } from "@/components/new-property-form"
import { APP_ROUTES } from "@/lib/routes"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export default async function NewPropertyPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`${APP_ROUTES.login}?next=${encodeURIComponent(APP_ROUTES.newProperty)}`)
  }

  return <NewPropertyForm userEmail={user.email ?? "Conta"} />
}
