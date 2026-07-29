import { ShieldCheck } from "lucide-react"

import { trustItems } from "@/components/home/home-data"
import { FadeScaleBox, FadeUpBox, StaggerBox } from "@/components/home/motion-primitives"
import { Badge } from "@/components/ui/badge"

export function SecuritySection() {
  return (
    <section id="seguranca" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <StaggerBox className="mx-auto max-w-[1280px] rounded-[2.5rem] border border-app-border bg-app-surface p-6 text-center shadow-sm sm:p-10">
        <FadeUpBox className="mx-auto max-w-4xl">
          <Badge variant="outline" className="mb-4 rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="size-3.5" />
            Confiança no processo
          </Badge>
          <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Mais confiança para pedir e receber documentos.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-app-text-muted">
            A CasaPronta ajuda a centralizar documentos de candidatura — como recibos de vencimento, contratos ou mapa de responsabilidades — num processo mais claro para quem arrenda e para quem se candidata.
          </p>
        </FadeUpBox>

        <FadeScaleBox className="mx-auto mt-10 grid max-w-5xl gap-4 text-left md:grid-cols-3">
          {trustItems.map((item) => {
            const Icon = item.icon

            return (
              <article key={item.title} className="rounded-[2rem] border border-app-border bg-app-surface-muted/70 p-5 shadow-sm transition-colors hover:border-primary/25 hover:bg-app-surface">
                <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-app-text-muted">{item.text}</p>
              </article>
            )
          })}
        </FadeScaleBox>
      </StaggerBox>
    </section>
  )
}
