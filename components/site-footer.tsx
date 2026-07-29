import Link from "next/link"
import { KeyRound } from "lucide-react"

import { APP_ROUTES } from "@/lib/routes"

const footerLinks = [
  {
    title: "Produto",
    links: [
      ["Como funciona", "#como-funciona"],
      ["Dashboard", "#produto"],
      ["Confiança", "#seguranca"],
      ["Ver exemplo", APP_ROUTES.propertyApplication("t2-almada-cova-da-piedade")],
      ["Planos", APP_ROUTES.plans],
    ],
  },
  {
    title: "Para proprietários",
    links: [
      ["Arrendar imóvel", `${APP_ROUTES.register}?next=${encodeURIComponent(APP_ROUTES.newProperty)}`],
      ["Criar conta grátis", APP_ROUTES.register],
      ["Entrar", APP_ROUTES.login],
    ],
  },
  {
    title: "CasaPronta",
    links: [
      ["Candidaturas", "#produto"],
      ["Documentos", "#seguranca"],
      ["Pedidos de visita", "#como-funciona"],
    ],
  },
] as const

export function SiteFooter() {
  return (
    <footer className="border-t border-app-border bg-app-surface/70 px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[1.2fr_1.8fr]">
        <div>
          <Link href={APP_ROUTES.home} className="inline-flex items-center gap-2.5" aria-label="CasaPronta, início">
            <span className="grid size-9 place-items-center rounded-full bg-foreground text-app-inverse">
              <KeyRound className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
          </Link>

          <p className="mt-4 max-w-md text-sm leading-6 text-app-text-muted">
            Uma forma mais clara de receber candidatos, pedidos de visita e documentos para arrendar casa.
          </p>

          <p className="mt-6 max-w-md text-xs leading-5 text-app-text-subtle">
            A CasaPronta está em desenvolvimento. As informações apresentadas nesta fase servem para demonstrar o funcionamento da plataforma.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold tracking-tight">{group.title}</h2>
              <ul className="mt-4 space-y-3">
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-app-text-muted transition-colors hover:text-primary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-[1280px] flex-col gap-3 border-t border-app-border pt-6 text-xs text-app-text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} CasaPronta. Todos os direitos reservados.</p>
        <p>Feito para processos de arrendamento mais simples e organizados.</p>
      </div>
    </footer>
  )
}
