import type { SupabaseClient } from "@supabase/supabase-js"

export type PlanId = "free" | "essential" | "professional"

export type PlanLimit = {
  activePropertyLimit: number | null
  planId: PlanId
}

const activeSubscriptionStatuses = new Set(["active", "trialing", "past_due"])

export async function getOrganizationPlanLimit(supabase: SupabaseClient, organizationId: string): Promise<PlanLimit> {
  const { data: subscription } = await supabase
    .from("organization_subscriptions")
    .select("plan_id,status,subscription_plans(active_property_limit)")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (subscription && activeSubscriptionStatuses.has(String(subscription.status))) {
    const planId = String(subscription.plan_id) as PlanId
    const plan = Array.isArray(subscription.subscription_plans)
      ? subscription.subscription_plans[0]
      : subscription.subscription_plans

    return {
      planId,
      activePropertyLimit: typeof plan?.active_property_limit === "number" ? plan.active_property_limit : null,
    }
  }

  const { data: freePlan } = await supabase
    .from("subscription_plans")
    .select("active_property_limit")
    .eq("id", "free")
    .maybeSingle()

  return {
    planId: "free",
    activePropertyLimit: typeof freePlan?.active_property_limit === "number" ? freePlan.active_property_limit : 1,
  }
}

export async function canPublishAnotherProperty(supabase: SupabaseClient, organizationId: string) {
  const limit = await getOrganizationPlanLimit(supabase, organizationId)

  if (limit.activePropertyLimit === null) {
    return { allowed: true, currentPublishedProperties: 0, ...limit }
  }

  const { count } = await supabase
    .from("properties")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("status", "published")

  const currentPublishedProperties = count ?? 0

  return {
    ...limit,
    allowed: currentPublishedProperties < limit.activePropertyLimit,
    currentPublishedProperties,
  }
}
