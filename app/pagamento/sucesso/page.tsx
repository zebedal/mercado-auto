import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import type Stripe from "stripe"
import { AlertCircle, ArrowRight, CheckCircle2, Clock3 } from "lucide-react"

import { BillingPortalButton } from "@/components/billing-portal-button"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { APP_ROUTES } from "@/lib/routes"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getStripe } from "@/lib/stripe"
import { syncStripeSubscription } from "@/lib/stripe-subscriptions"

export const metadata: Metadata = {
  title: "Plano ativado",
  description: "Confirmação de subscrição CasaPronta.",
}

type PaymentSuccessPageProps = {
  searchParams: Promise<{ session_id?: string }>
}

const planLabels: Record<string, string> = {
  essential: "Essencial",
  professional: "Profissional",
}

const activeStatuses = new Set(["active", "trialing", "past_due"])

function getSubscriptionFromSession(session: Stripe.Checkout.Session) {
  if (!session.subscription || typeof session.subscription === "string") return null
  return session.subscription as Stripe.Subscription
}

export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const { session_id: sessionId } = await searchParams
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`${APP_ROUTES.login}?next=${encodeURIComponent(APP_ROUTES.paymentSuccess)}`)
  }

  const { data: organizationId } = await supabase.rpc("ensure_owner_organization")

  let state: "success" | "pending" | "error" = "error"
  let title = "Não conseguimos confirmar o plano."
  let description = "O pagamento pode ainda estar a ser processado. Se acabou de pagar, aguarde alguns segundos e volte ao dashboard."
  let planName = "Plano"

  if (sessionId && organizationId) {
    try {
      const stripe = getStripe()
      const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] })
      const belongsToOrganization = session.client_reference_id === organizationId || session.metadata?.organizationId === organizationId

      if (!belongsToOrganization) {
        throw new Error("A sessão de pagamento não pertence a esta conta.")
      }

      let subscription = getSubscriptionFromSession(session)

      if (!subscription && typeof session.subscription === "string") {
        subscription = await stripe.subscriptions.retrieve(session.subscription)
      }

      const planId = subscription?.metadata.planId ?? session.metadata?.planId ?? ""
      planName = planLabels[planId] ?? (planId || "Plano")

      if (subscription) {
        await syncStripeSubscription(subscription)
      }

      if (subscription && activeStatuses.has(subscription.status)) {
        state = "success"
        title = `Plano ${planName} ativado.`
        description = "A sua subscrição ficou associada à conta. Já pode usar os limites do novo plano na CasaPronta."
      } else {
        state = "pending"
        title = "Pagamento recebido, plano em ativação."
        description = "O Stripe ainda está a finalizar a subscrição. Normalmente isto demora poucos segundos; se necessário, volte a abrir o dashboard daqui a pouco."
      }
    } catch (error) {
      state = "error"
      description = error instanceof Error ? error.message : description
    }
  }

  const icon = state === "success"
    ? <CheckCircle2 className="size-7" />
    : state === "pending"
      ? <Clock3 className="size-7" />
      : <AlertCircle className="size-7" />

  return (
    <main className="min-h-screen bg-app-bg px-4 py-4 text-foreground sm:px-6 lg:px-8">
      <SiteHeader />
      <section className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-3xl place-items-center py-16">
        <Card className="w-full overflow-hidden rounded-[2.4rem] border-app-border bg-app-surface shadow-2xl shadow-app-shadow/8">
          <CardContent className="p-6 text-center sm:p-10">
            <div className={`mx-auto grid size-16 place-items-center rounded-full ${state === "success" ? "bg-state-success-bg text-state-success-icon" : state === "pending" ? "bg-state-warning-bg text-state-warning-fg" : "bg-state-danger-bg text-state-danger-icon"}`}>
              {icon}
            </div>
            <Badge variant="outline" className="mt-6 rounded-full bg-app-surface-muted">Subscrição</Badge>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-app-text-muted">{description}</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link href={APP_ROUTES.dashboard} className={buttonVariants({ className: "h-11 cursor-pointer rounded-full bg-foreground px-5 text-app-inverse hover:bg-foreground/90" })}>
                Ir para o dashboard
                <ArrowRight className="size-4" />
              </Link>
              <BillingPortalButton className="h-11 bg-app-surface" />
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
