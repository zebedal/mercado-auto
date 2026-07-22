import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import { RentalHeroAnimation } from "@/components/home/rental-hero-animation"
import { TypewriterText } from "@/components/home/typewriter-text"
import { FadeUpBox, HeroStaggerBox, HeroVisualBox, HoverLift } from "@/components/home/motion-primitives"
import { heroSteps } from "@/components/home/home-data"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { APP_ROUTES } from "@/lib/routes"

export function HeroSection() {
  return (
    <section className="relative px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(242,117,96,0.09),transparent_32%),radial-gradient(circle_at_84%_18%,rgba(15,23,42,0.055),transparent_28%)]" />
      <SiteHeader />

      <div className="relative z-10 mx-auto grid max-w-[1280px] gap-12 pb-10 pt-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:pb-12 lg:pt-22">
        <HeroStaggerBox>
          <FadeUpBox>
            <Badge variant="outline" className="mb-5 h-8 rounded-full border-primary/20 bg-white/80 px-3 text-primary shadow-sm">
              <Sparkles className="size-3.5" />
              Para senhorios e pequenas agências
            </Badge>
          </FadeUpBox>
          <FadeUpBox>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Receba candidatos para arrendar.
          </h1>
          </FadeUpBox>
          <FadeUpBox>
            <p className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
              <TypewriterText text="Sem perder o fio à conversa." />
            </p>
          </FadeUpBox>
          <FadeUpBox>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              A CasaPronta transforma cada anúncio numa página de candidatura para arrendamento: pedidos de visita, documentos e decisões ficam organizados por imóvel.
            </p>
          </FadeUpBox>
          <FadeUpBox className="mt-8 flex flex-col gap-3 sm:flex-row">
            <HoverLift>
              <Link
                href={APP_ROUTES.register}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary/90"
              >
                Começar grátis <ArrowRight className="size-4" />
              </Link>
            </HoverLift>
            <HoverLift>
              <Link
                href={APP_ROUTES.propertyApplication("t2-almada-cova-da-piedade")}
                className="inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-slate-50"
              >
                Ver página de exemplo
              </Link>
            </HoverLift>
          </FadeUpBox>
          <FadeUpBox>
            <p className="mt-4 text-sm text-slate-500">
              Registo gratuito, com 1 imóvel publicado incluído. <Link href={APP_ROUTES.plans} className="font-medium text-primary hover:underline">Ver planos</Link>
            </p>
          </FadeUpBox>

          <FadeUpBox className="mt-9 grid max-w-xl grid-cols-3 gap-3">
            {[
              ["24", "interessados"],
              ["2", "modos de candidatura"],
              ["5 MB", "por documento"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-3xl border border-slate-200 bg-white/78 p-4 shadow-sm backdrop-blur-xl">
                <p className="text-2xl font-semibold tracking-tight">{value}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{label}</p>
              </div>
            ))}
          </FadeUpBox>
        </HeroStaggerBox>

        <HeroVisualBox className="relative">
          <div className="absolute -inset-6 rounded-[3rem] bg-primary/10 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2.25rem] border border-white/80 bg-white/86 p-4 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl sm:p-6">
            <RentalHeroAnimation />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {heroSteps.map((step, index) => {
                const Icon = step.icon
                return (
                  <div key={step.title} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-full bg-accent text-primary">
                        <Icon className="size-4" />
                      </span>
                      <span className="text-xs font-medium text-slate-400">0{index + 1}</span>
                    </div>
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{step.text}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </HeroVisualBox>
      </div>
    </section>
  )
}
