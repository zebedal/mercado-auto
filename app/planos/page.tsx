import type { Metadata } from "next"
import { Check, HelpCircle, Sparkles } from "lucide-react"

import { RentPropertyCta } from "@/components/home/rent-property-cta"
import { PlanCheckoutButton } from "@/components/plan-checkout-button"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Planos",
  description:
    "Planos da CasaPronta para senhorios e pequenas agências: comece gratuitamente com 1 imóvel publicado e evolua quando precisar de mais capacidade.",
}

const plans = [
  {
    id: "free",
    name: "Gratuito",
    price: "0 €",
    cadence: "para começar",
    description: "Ideal para um proprietário que quer testar a CasaPronta com um único imóvel.",
    badge: "Registo grátis",
    highlighted: false,
    features: [
      "1 imóvel publicado",
      "Pedidos de visita e candidaturas incluídos",
      "Documentos básicos por candidato",
      "Página pública do imóvel",
      "Documentos por candidato",
    ],
    cta: "Começar grátis",
  },
  {
    id: "essential",
    name: "Essencial",
    price: "9 €",
    cadence: "/ mês",
    description: "Para quem arrenda mais do que um imóvel ou quer acompanhar candidaturas com mais margem.",
    badge: "Recomendado",
    highlighted: true,
    features: [
      "Até 3 imóveis publicados",
      "Pedidos de visita e candidaturas incluídos",
      "Dashboard por imóvel",
      "Comparação de candidatos",
      "Histórico e estados do processo",
    ],
    cta: "Escolher Essencial",
  },
  {
    id: "professional",
    name: "Profissional",
    price: "29 €",
    cadence: "/ mês",
    description: "Para pequenas agências ou proprietários com gestão recorrente de vários imóveis.",
    badge: "Para equipas",
    highlighted: false,
    features: [
      "Até 15 imóveis publicados",
      "Pedidos de visita e candidaturas incluídos",
      "Preparado para equipa/agência",
      "Templates de condições/documentos",
      "Prioridade em melhorias futuras",
    ],
    cta: "Falar connosco",
  },
] as const

const comparison = [
  ["Imóveis publicados", "1", "3", "15"],
  ["Pedidos de visita", "Incluído", "Incluído", "Incluído"],
  ["Documentos por candidato", "Incluído", "Incluído", "Incluído"],
  ["Equipa/agência", "—", "—", "Preparado"],
] as const

export default function PlansPage() {
  return (
    <main className="min-h-screen bg-app-bg text-foreground">
      <section className="relative px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(47,111,94,0.022),transparent_32%),radial-gradient(circle_at_84%_18%,rgba(15,23,42,0.08),transparent_28%)]" />
        <SiteHeader />

        <div className="relative z-10 mx-auto max-w-[1280px] pt-16 text-center lg:pt-22">
          <Badge variant="outline" className="mb-5 h-8 rounded-full border-primary/20 bg-app-surface/80 px-3 text-primary shadow-sm">
            <Sparkles className="size-3.5" />
            Registo gratuito
          </Badge>
          <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl">
            Planos simples para arrendar sem complicar.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-app-text-muted">
            Comece gratuitamente com 1 imóvel publicado. Quando precisar de mais imóveis, mais candidaturas ou uma gestão mais profissional, pode evoluir para um plano pago.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto grid max-w-[1280px] gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={
                plan.highlighted
                  ? "relative overflow-hidden rounded-[2.25rem] border border-primary/40 bg-foreground p-6 text-app-inverse shadow-2xl shadow-primary/8"
                  : "relative overflow-hidden rounded-[2.25rem] border border-app-border bg-app-surface p-6 shadow-sm"
              }
            >
              {plan.highlighted ? <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(47,111,94,0.028),transparent_32%)]" /> : null}
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-2xl font-semibold tracking-tight">{plan.name}</h2>
                  <span className={plan.highlighted ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground" : "rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary"}>
                    {plan.badge}
                  </span>
                </div>
                <p className={plan.highlighted ? "mt-4 text-sm leading-6 text-app-inverse/68" : "mt-4 text-sm leading-6 text-app-text-muted"}>{plan.description}</p>

                <div className="mt-7 flex items-end gap-1">
                  <span className="text-5xl font-semibold tracking-tight">{plan.price}</span>
                  <span className={plan.highlighted ? "pb-1 text-sm text-app-inverse/58" : "pb-1 text-sm text-app-text-subtle"}>{plan.cadence}</span>
                </div>

                <ul className="mt-7 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm">
                      <span className={plan.highlighted ? "grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" : "grid size-5 shrink-0 place-items-center rounded-full bg-accent text-primary"}>
                        <Check className="size-3.5" />
                      </span>
                      <span className={plan.highlighted ? "text-app-inverse/78" : "text-app-text-strong"}>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {plan.id === "free" ? (
                    <RentPropertyCta className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-app-inverse transition-colors hover:bg-foreground/90 aria-disabled:pointer-events-none aria-disabled:opacity-70" />
                  ) : (
                    <PlanCheckoutButton
                      planId={plan.id}
                      className={plan.highlighted ? "h-11 w-full rounded-full bg-app-surface px-5 text-sm font-medium text-foreground hover:bg-app-surface/90" : "h-11 w-full rounded-full bg-foreground px-5 text-sm font-medium text-app-inverse hover:bg-foreground/90"}
                    >
                      {plan.cta}
                    </PlanCheckoutButton>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[2.25rem] border border-app-border bg-app-surface shadow-sm">
          <div className="border-b border-app-border p-6 sm:p-8">
            <h2 className="text-3xl font-semibold tracking-tight">Comparação rápida</h2>
            <p className="mt-3 text-sm leading-6 text-app-text-muted">Mantemos poucos planos para a escolha ser óbvia e previsível.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-app-surface-muted text-app-text-subtle">
                <tr>
                  <th className="px-6 py-4 font-medium">Funcionalidade</th>
                  <th className="px-6 py-4 font-medium">Gratuito</th>
                  <th className="px-6 py-4 font-medium">Essencial</th>
                  <th className="px-6 py-4 font-medium">Profissional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border">
                {comparison.map(([feature, free, essential, professional]) => (
                  <tr key={feature}>
                    <td className="px-6 py-4 font-medium text-foreground">{feature}</td>
                    <td className="px-6 py-4 text-app-text-muted">{free}</td>
                    <td className="px-6 py-4 text-app-text-muted">{essential}</td>
                    <td className="px-6 py-4 text-app-text-muted">{professional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1280px] gap-4 lg:grid-cols-3">
          {[
            ["Porque existe plano gratuito?", "Porque queremos que um proprietário comum consiga publicar 1 imóvel e perceber valor antes de pagar."],
            ["Os preços são finais?", "São a proposta inicial para MVP. Antes de produção podemos ajustar limites, nomes e valores."],
            ["O que acontece ao atingir o limite?", "A ideia é manter os imóveis ativos e sugerir upgrade apenas quando quiser publicar mais imóveis do que o plano permite."],
          ].map(([question, answer]) => (
            <article key={question} className="rounded-[2rem] border border-app-border bg-app-surface p-5 shadow-sm">
              <HelpCircle className="size-5 text-primary" />
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{question}</h3>
              <p className="mt-3 text-sm leading-6 text-app-text-muted">{answer}</p>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
