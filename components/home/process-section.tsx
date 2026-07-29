import { MousePointerClick } from "lucide-react"

import { FadeUpBox, StaggerBox } from "@/components/home/motion-primitives"
import { ProcessTimelineVisual } from "@/components/home/process-timeline-visual"
import { Badge } from "@/components/ui/badge"

export function ProcessSection() {
  return (
    <section id="como-funciona" className="px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12 lg:px-8">
      <StaggerBox className="mx-auto max-w-[1280px]">
        <FadeUpBox className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-4 rounded-full bg-app-surface text-app-text-muted shadow-sm">
              <MousePointerClick className="size-3.5 text-primary" />
              Do contacto à decisão
            </Badge>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Um processo simples para cada imóvel.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-app-text-muted">
              A CasaPronta não substitui os portais onde anuncia hoje. Acrescenta uma camada organizada para transformar contactos dispersos em pedidos de visita e candidaturas de arrendamento fáceis de comparar.
            </p>
          </FadeUpBox>

        <div className="mt-10">
          <ProcessTimelineVisual />
        </div>
      </StaggerBox>
    </section>
  )
}
