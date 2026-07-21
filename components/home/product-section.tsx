import Link from "next/link"
import { ArrowRight, Check, ClipboardCheck, ClipboardList, FileText, MessageSquareText, UsersRound } from "lucide-react"

import { candidateRows, productHighlights } from "@/components/home/home-data"
import { FadeScaleBox, FadeUpBox, InViewBox, StaggerBox } from "@/components/home/motion-primitives"
import { Badge } from "@/components/ui/badge"
import { APP_ROUTES } from "@/lib/routes"

export function ProductSection() {
  return (
    <section id="produto" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-[1280px] gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <StaggerBox>
          <FadeUpBox>
            <Badge variant="outline" className="mb-4 rounded-full bg-white text-slate-600 shadow-sm">
              <ClipboardList className="size-3.5 text-primary" />
              Valor para proprietários
            </Badge>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Deixe de escolher inquilinos no meio de mensagens soltas.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Quando recebe dezenas de contactos para arrendar casa, a dificuldade não é só responder. É perceber quem pediu visita, quem já enviou documentos e que candidatura merece atenção primeiro.
            </p>
          </FadeUpBox>

          <StaggerBox className="mt-7 grid gap-3">
            {productHighlights.map((highlight) => (
              <FadeScaleBox key={highlight} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="grid size-7 place-items-center rounded-full bg-accent text-primary">
                  <Check className="size-4" />
                </span>
                <span className="text-sm font-medium text-slate-700">{highlight}</span>
              </FadeScaleBox>
            ))}
          </StaggerBox>

          <FadeUpBox className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={APP_ROUTES.register}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-white transition-colors hover:bg-foreground/90"
            >
              Criar primeira página <ArrowRight className="size-4" />
            </Link>
            <Link
              href={APP_ROUTES.propertyApplication("t2-almada-cova-da-piedade")}
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-slate-50"
            >
              Ver página pública
            </Link>
          </FadeUpBox>
        </StaggerBox>

        <InViewBox className="rounded-[2.25rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/8">
          <div className="rounded-[1.75rem] bg-foreground p-5 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-white/52">Resumo do imóvel</p>
                <h3 className="mt-2 text-2xl font-semibold">T2 em Almada</h3>
                <p className="mt-2 text-sm text-white/60">24 interessados · 8 candidaturas completas</p>
              </div>
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">Priorizar hoje</span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                [UsersRound, "24", "interessados"],
                [FileText, "12", "docs recebidos"],
                [ClipboardCheck, "5", "por decidir"],
              ].map(([Icon, value, label]) => {
                const MetricIcon = Icon as typeof UsersRound

                return (
                  <div key={String(label)} className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/10">
                    <MetricIcon className="mb-3 size-4 text-primary" />
                    <p className="text-2xl font-semibold">{String(value)}</p>
                    <p className="mt-1 text-xs text-white/58">{String(label)}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {candidateRows.map((candidate) => (
              <div key={candidate.name} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{candidate.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{candidate.type}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">{candidate.status}</span>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-xl bg-white p-2">
                    <p className="text-[0.68rem] uppercase tracking-wide text-slate-400">Rendimento</p>
                    <p className="mt-1 text-xs font-semibold text-slate-700">{candidate.income}</p>
                  </div>
                  <div className="rounded-xl bg-white p-2">
                    <p className="text-[0.68rem] uppercase tracking-wide text-slate-400">Documentos</p>
                    <p className="mt-1 text-xs font-semibold text-slate-700">{candidate.documents}</p>
                  </div>
                  <div className="rounded-xl bg-white p-2">
                    <p className="text-[0.68rem] uppercase tracking-wide text-slate-400">Nota</p>
                    <p className="mt-1 text-xs font-semibold text-slate-700">{candidate.signal}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-[1.5rem] border border-primary/15 bg-accent p-4 text-primary">
            <MessageSquareText className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm leading-6">
              Em vez de procurar recibos, horários e notas em várias conversas, abre uma ficha por candidato e decide o próximo passo com contexto.
            </p>
          </div>
        </InViewBox>
      </div>
    </section>
  )
}
