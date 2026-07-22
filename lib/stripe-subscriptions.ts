import type Stripe from "stripe"

import { createAdminSupabaseClient } from "@/lib/supabase/admin"

function unixToIso(value?: number | null) {
  return value ? new Date(value * 1000).toISOString() : null
}

export async function syncStripeSubscription(subscription: Stripe.Subscription) {
  const supabase = createAdminSupabaseClient()
  const organizationId = subscription.metadata.organizationId
  const planId = subscription.metadata.planId

  if (!organizationId || !planId) return null

  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id
  const currentPeriodEnd = unixToIso(subscription.items.data[0]?.current_period_end)

  if (customerId) {
    const { error: organizationError } = await supabase
      .from("organizations")
      .update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() })
      .eq("id", organizationId)

    if (organizationError) throw organizationError
  }

  const { data, error } = await supabase
    .from("organization_subscriptions")
    .upsert(
      {
        organization_id: organizationId,
        plan_id: planId,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
        current_period_end: currentPeriodEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "stripe_subscription_id" }
    )
    .select("id,plan_id,status,current_period_end")
    .single()

  if (error) throw error

  return data
}
