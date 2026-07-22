import Stripe from "stripe"

export const stripePriceEnvByPlan = {
  essential: "STRIPE_PRICE_ESSENTIAL",
  professional: "STRIPE_PRICE_PROFESSIONAL",
} as const

export type PaidPlanId = keyof typeof stripePriceEnvByPlan

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is missing.")
  }

  return new Stripe(secretKey, {
    appInfo: {
      name: "CasaPronta",
      version: "0.1.0",
    },
  })
}

export function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
}
