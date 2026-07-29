import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, XCircle } from "lucide-react"

import { SiteHeader } from "@/components/site-header"
import { Card, CardContent } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { APP_ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  title: "Pagamento cancelado",
  description: "O checkout da CasaPronta foi cancelado.",
}

export default function PaymentCancelledPage() {
  return (
    <main className="min-h-screen bg-app-bg px-4 py-4 text-foreground sm:px-6 lg:px-8">
      <SiteHeader />
      <section className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-3xl place-items-center py-16">
        <Card className="w-full overflow-hidden rounded-[2.4rem] border-app-border bg-app-surface shadow-2xl shadow-app-shadow/8">
          <CardContent className="p-6 text-center sm:p-10">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-app-surface-subtle text-app-text-subtle">
              <XCircle className="size-7" />
            </div>
            <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Pagamento cancelado.</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-app-text-muted">
              Não foi feita nenhuma alteração ao seu plano. Pode voltar aos planos e escolher novamente quando quiser.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={APP_ROUTES.plans} className={buttonVariants({ className: "h-11 cursor-pointer rounded-full bg-foreground px-5 text-app-inverse hover:bg-foreground/90" })}>
                Ver planos
              </Link>
              <Link href={APP_ROUTES.dashboard} className={buttonVariants({ variant: "outline", className: "h-11 cursor-pointer rounded-full bg-app-surface px-5" })}>
                <ArrowLeft className="size-4" />
                Voltar ao dashboard
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
