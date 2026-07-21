import { ShieldCheck } from "lucide-react"

import { trustItems } from "@/components/home/home-data"
import { FadeScaleBox, FadeUpBox, StaggerBox } from "@/components/home/motion-primitives"
import { Badge } from "@/components/ui/badge"

export function SecuritySection() {
  return (
    <section id="seguranca" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <StaggerBox className="mx-auto max-w-[1280px] rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10 text-center">
        <FadeUpBox className="mx-auto max-w-4xl">
          <Badge variant="outline" className="mb-4 rounded-full bg-accent text-primary">
            <ShieldCheck className="size-3.5" />
            Dados sensíveis com cuidado
          </Badge>
          <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Documentos de arrendamento guardados com mais segurança.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">
            Cada conta guarda imóveis, candidatos, pedidos de visita e documentos num só lugar — com acesso seguro e tudo pronto para acompanhar o processo do primeiro contacto à decisão.
          </p>
        </FadeUpBox>
        <FadeScaleBox className="mt-8 grid gap-3 sm:grid-cols-3 mx-auto max-w-4xl lg:grid-cols-3">
          {trustItems.map(([Icon, label]) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-primary">
                <Icon className="size-4" />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </div>
          ))}
        </FadeScaleBox>
      </StaggerBox>
    </section>
  )
}
