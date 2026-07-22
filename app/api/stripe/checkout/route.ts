import { APP_ROUTES } from "@/lib/routes"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getAppUrl, getStripe, type PaidPlanId, stripePriceEnvByPlan } from "@/lib/stripe"

const paidPlans = new Set<PaidPlanId>(["essential", "professional"])

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão para escolher um plano." }, { status: 401 })
  }

  const payload = (await request.json().catch(() => null)) as { planId?: unknown } | null
  const planId = String(payload?.planId ?? "") as PaidPlanId

  if (!paidPlans.has(planId)) {
    return Response.json({ error: "Plano inválido." }, { status: 422 })
  }

  const { data: organizationId, error: organizationError } = await supabase.rpc("ensure_owner_organization")

  if (organizationError || !organizationId) {
    return Response.json({ error: "Não foi possível preparar a sua conta.", details: organizationError?.message }, { status: 400 })
  }

  const [{ data: organization }, { data: plan }] = await Promise.all([
    supabase
      .from("organizations")
      .select("id,name,billing_email,stripe_customer_id")
      .eq("id", organizationId)
      .single<{ id: string; name: string; billing_email: string | null; stripe_customer_id: string | null }>(),
    supabase
      .from("subscription_plans")
      .select("id,name,stripe_price_id")
      .eq("id", planId)
      .single<{ id: string; name: string; stripe_price_id: string | null }>(),
  ])

  const priceId = plan?.stripe_price_id ?? process.env[stripePriceEnvByPlan[planId]]

  if (!organization || !plan || !priceId) {
    return Response.json(
      { error: "Este plano ainda não está configurado no Stripe. Confirme o Price ID no Supabase ou nas variáveis de ambiente." },
      { status: 400 }
    )
  }

  let customerId = organization.stripe_customer_id
  const stripe = getStripe()

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: organization.billing_email ?? user.email ?? undefined,
      name: organization.name,
      metadata: {
        organizationId: organization.id,
        userId: user.id,
      },
    })

    customerId = customer.id

    const { error: customerUpdateError } = await createAdminSupabaseClient()
      .from("organizations")
      .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
      .eq("id", organization.id)

    if (customerUpdateError) {
      return Response.json(
        { error: "Não foi possível ligar o cliente Stripe à sua conta.", details: customerUpdateError.message },
        { status: 500 }
      )
    }
  }

  const appUrl = getAppUrl()
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}${APP_ROUTES.paymentSuccess}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}${APP_ROUTES.paymentCancelled}`,
    client_reference_id: organization.id,
    metadata: {
      organizationId: organization.id,
      planId,
    },
    subscription_data: {
      metadata: {
        organizationId: organization.id,
        planId,
      },
    },
  })

  return Response.json({ url: session.url })
}
