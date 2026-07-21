import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { FinalCtaBox, HoverLift } from "@/components/home/motion-primitives"
import { APP_ROUTES } from "@/lib/routes"

export function FinalCtaSection() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8">
      <FinalCtaBox className="mx-auto max-w-[1280px] rounded-[2.25rem] bg-foreground p-8 text-white sm:p-12 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium text-primary">CasaPronta</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Uma forma mais clara de gerir candidatos para arrendar.
          </h2>
        </div>
        <HoverLift className="mt-7 flex justify-center">
          <Link
            href={APP_ROUTES.register}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-foreground transition-colors hover:bg-white/90 lg:mt-0"
          >
            Criar conta <ArrowRight className="size-4" />
          </Link>
        </HoverLift>
      </FinalCtaBox>
    </section>
  )
}
