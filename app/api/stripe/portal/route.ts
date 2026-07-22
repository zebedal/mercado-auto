import { APP_ROUTES } from "@/lib/routes"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getAppUrl, getStripe } from "@/lib/stripe"

async function resolveStripeCustomerId(organizationId: string, currentCustomerId?: string | null) {
  if (currentCustomerId) return currentCustomerId

  const adminSupabase = createAdminSupabaseClient()
  const { data: subscription } = await adminSupabase
    .from("organization_subscriptions")
    .select("stripe_subscription_id")
    .eq("organization_id", organizationId)
    .in("status", ["active", "trialing", "past_due", "incomplete"])
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ stripe_subscription_id: string | null }>()

  if (!subscription?.stripe_subscription_id) return null

  const stripeSubscription = await getStripe().subscriptions.retrieve(subscription.stripe_subscription_id)
  const customerId = typeof stripeSubscription.customer === "string"
    ? stripeSubscription.customer
    : stripeSubscription.customer.id

  if (!customerId) return null

  const { error } = await adminSupabase
    .from("organizations")
    .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
    .eq("id", organizationId)

  if (error) throw error

  return customerId
}

export async function POST() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 })
  }

  const { data: organizationId, error: organizationError } = await supabase.rpc("ensure_owner_organization")

  if (organizationError || !organizationId) {
    return Response.json({ error: "Não foi possível preparar a sua conta.", details: organizationError?.message }, { status: 400 })
  }

  const { data: organization } = await supabase
    .from("organizations")
    .select("stripe_customer_id")
    .eq("id", organizationId)
    .single<{ stripe_customer_id: string | null }>()

  const customerId = await resolveStripeCustomerId(organizationId, organization?.stripe_customer_id)

  if (!customerId) {
    return Response.json({ error: "Ainda não existe uma subscrição para gerir." }, { status: 400 })
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: `${getAppUrl()}${APP_ROUTES.dashboard}`,
  })

  return Response.json({ url: session.url })
}
