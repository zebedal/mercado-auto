import { createServerSupabaseClient } from "@/lib/supabase/server"
import type { BillingSummary } from "@/lib/types"

const planFallbackNames: Record<string, string> = {
  essential: "Essencial",
  free: "Gratuito",
  professional: "Profissional",
}

type SubscriptionPlanRelation = {
  name?: string | null
}

type OrganizationSubscriptionRow = {
  current_period_end: string | null
  plan_id: string | null
  status: string | null
  subscription_plans: SubscriptionPlanRelation | SubscriptionPlanRelation[] | null
}

function getPlanRelationName(plan: OrganizationSubscriptionRow["subscription_plans"]) {
  if (Array.isArray(plan)) return plan[0]?.name ?? null
  return plan?.name ?? null
}

export async function GET() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 })
  }

  const fallback: BillingSummary = {
    currentPeriodEnd: null,
    hasStripeCustomer: false,
    planId: "free",
    planName: "Gratuito",
    status: "free",
  }

  const { data: organizationId, error: organizationError } = await supabase.rpc("ensure_owner_organization")

  if (organizationError || !organizationId) {
    return Response.json({ billing: fallback })
  }

  const [organizationResult, subscriptionResult] = await Promise.all([
    supabase
      .from("organizations")
      .select("stripe_customer_id")
      .eq("id", organizationId)
      .maybeSingle<{ stripe_customer_id: string | null }>(),
    supabase
      .from("organization_subscriptions")
      .select("plan_id,status,current_period_end,subscription_plans(name)")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle<OrganizationSubscriptionRow>(),
  ])

  const subscription = subscriptionResult.data
  const planId = subscription?.plan_id ?? "free"

  return Response.json({
    billing: {
      currentPeriodEnd: subscription?.current_period_end ?? null,
      hasStripeCustomer: Boolean(organizationResult.data?.stripe_customer_id),
      planId,
      planName: getPlanRelationName(subscription?.subscription_plans ?? null) ?? planFallbackNames[planId] ?? "Plano atual",
      status: subscription?.status ?? "free",
    } satisfies BillingSummary,
  })
}
