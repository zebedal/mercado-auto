import Stripe from "stripe"

import { getStripe } from "@/lib/stripe"
import { syncStripeSubscription } from "@/lib/stripe-subscriptions"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    return Response.json({ error: "STRIPE_WEBHOOK_SECRET is missing." }, { status: 500 })
  }

  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return Response.json({ error: "Missing Stripe signature." }, { status: 400 })
  }

  const body = await request.text()
  let event: Stripe.Event

  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Invalid webhook signature." }, { status: 400 })
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncStripeSubscription(event.data.object as Stripe.Subscription)
      break
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.mode === "subscription" && typeof session.subscription === "string") {
        const subscription = await getStripe().subscriptions.retrieve(session.subscription)
        await syncStripeSubscription(subscription)
      }
      break
    }
    default:
      break
  }

  return Response.json({ received: true })
}
