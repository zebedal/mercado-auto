import Image from "next/image"
import Link from "next/link"

import { FinalCtaBox, HoverLift } from "@/components/home/motion-primitives"
import { RentPropertyCta } from "@/components/home/rent-property-cta"
import { APP_ROUTES } from "@/lib/routes"

export function FinalCtaSection() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8">
      <FinalCtaBox className="relative mx-auto max-w-[1280px] overflow-hidden rounded-[2.25rem] bg-foreground p-8 text-center text-app-inverse shadow-2xl shadow-app-shadow/16 sm:p-12">
        <Image
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=82"
          alt=""
          fill
          sizes="(min-width: 1280px) 1280px, 100vw"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-app-overlay/82" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-app-overlay/86 via-app-overlay/68 to-app-overlay/72" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(47,111,94,0.04),transparent_30%),radial-gradient(circle_at_82%_76%,rgba(255,255,255,0.16),transparent_24%)]" />
        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="text-sm font-medium text-primary">CasaPronta</p>
          <h2 className="mx-auto mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Tem um imóvel para arrendar?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-app-inverse/76">
            Receba interessados, pedidos de visita e documentos numa página organizada para cada imóvel — sem depender de mensagens espalhadas.
          </p>
        </div>

        <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <HoverLift>
            <RentPropertyCta className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-app-surface px-6 text-sm font-medium text-foreground transition-colors hover:bg-app-surface/90 aria-disabled:pointer-events-none aria-disabled:opacity-70" />
          </HoverLift>
          <HoverLift>
            <Link
              href={APP_ROUTES.propertyApplication("t2-almada-cova-da-piedade")}
              className="inline-flex h-12 items-center justify-center rounded-full border border-app-surface/14 bg-app-surface/8 px-6 text-sm font-medium text-app-inverse backdrop-blur-md transition-colors hover:bg-app-surface/12"
            >
              Ver página de exemplo
            </Link>
          </HoverLift>
        </div>

        <p className="relative z-10 mt-6 text-sm text-app-inverse/58">Pode começar com um único imóvel.</p>
      </FinalCtaBox>
    </section>
  )
}
