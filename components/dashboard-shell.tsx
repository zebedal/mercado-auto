"use client"

import Link from "next/link"
import { useState } from "react"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  ClipboardList,
  Copy,
  FileText,
  Home,
  Inbox,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquareText,
  Plus,
  Search,
  Sparkles,
} from "lucide-react"

import { AccountActions } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { applicationModeLabels, statusLabels, submissionTypeLabels } from "@/lib/mock-data"
import { APP_ROUTES } from "@/lib/routes"
import type { RentalApplication, RentalProperty } from "@/lib/types"

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    currency: "EUR",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value)
}


const dashboardFade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
}

const dashboardStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
}

type DashboardShellProps = {
  applications: RentalApplication[]
  property: RentalProperty
  source: "mock" | "supabase" | "supabase-partial"
  userEmail: string
}

export function DashboardShell({ applications, property, source, userEmail }: DashboardShellProps) {
  const [propertyType, setPropertyType] = useState(property.typology.toLowerCase())
  const [monthlyRent, setMonthlyRent] = useState(String(property.rentMonthly))
  const [copied, setCopied] = useState(false)

  const publicLink = `casapronta.pt${APP_ROUTES.propertyApplication(property.slug)}`

  function copyLink() {
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <motion.main initial="hidden" animate="show" variants={dashboardStagger} className="min-h-screen bg-background text-foreground">
      <motion.header variants={dashboardFade} className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href={APP_ROUTES.home} className="flex items-center gap-2.5" aria-label="CasaPronta, início">
            <span className="grid size-9 place-items-center rounded-lg bg-foreground text-white">
              <KeyRound className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-slate-100 p-1 text-sm md:flex">
            <Button variant="secondary" className="h-8 rounded-full bg-white px-3 shadow-sm">
              <Inbox className="size-4" />
              Imóveis
            </Button>
            <Button variant="ghost" className="h-8 rounded-full px-3 text-slate-600">
              <ClipboardList className="size-4" />
              Interessados
            </Button>
            <Button variant="ghost" className="h-8 rounded-full px-3 text-slate-600">
              <FileText className="size-4" />
              Templates
            </Button>
          </nav>

          <div className="flex items-center gap-2">
            <AccountActions showDashboardLink={false} />
            <Button className="h-9 rounded-full bg-foreground px-4 text-white hover:bg-foreground/90">
              <Plus className="size-4" />
              Novo imóvel
            </Button>
          </div>
        </div>
      </motion.header>

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <motion.section variants={dashboardFade} className="mb-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <Badge variant="outline" className="mb-4 rounded-full border-slate-200 bg-white px-3 py-1 text-slate-600">
              <Sparkles className="size-3.5 text-primary" />
              Painel para arrendamento
              {source !== "mock" && <span className="ml-1 text-primary">Ligado à Supabase</span>}
            </Badge>
            <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Gere interessados sem perder o controlo do processo.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Cria uma página por imóvel, partilha o link no anúncio e recebe candidaturas organizadas num só lugar.
            </p>
          </div>

          <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex min-w-0 flex-col gap-2 rounded-md bg-slate-50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0 break-all font-mono text-sm text-slate-600 sm:truncate">{publicLink}</span>
              <Button onClick={copyLink} size="sm" variant="outline" className="h-8 shrink-0 bg-white">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
          </div>
        </motion.section>

        <motion.div variants={dashboardStagger} className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="space-y-4">
          <motion.section variants={dashboardFade} whileHover={{ y: -2 }} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">Imóvel ativo</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{property.title}</h2>
                <p className="mt-2 text-sm text-slate-500">{applicationModeLabels[property.applicationMode]}</p>
              </div>
              <Badge className="rounded-full bg-accent text-primary hover:bg-accent">Publicado</Badge>
            </div>

            <div className="mt-5 grid gap-3">
              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Tipo
                <Select
                  value={propertyType}
                  onValueChange={(value) => value && setPropertyType(value)}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="t0">T0</SelectItem>
                    <SelectItem value="t1">T1</SelectItem>
                    <SelectItem value="t2">T2</SelectItem>
                    <SelectItem value="t3">T3</SelectItem>
                    <SelectItem value="moradia">Moradia</SelectItem>
                  </SelectContent>
                </Select>
              </label>

              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Renda mensal
                <Input
                  inputMode="numeric"
                  value={monthlyRent}
                  onChange={(event) => setMonthlyRent(event.target.value)}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium text-slate-700">
                Localização
                <Input defaultValue={`${property.municipality}, ${property.locality}`} />
              </label>
            </div>

            <Separator className="my-5" />

            <div className="space-y-3">
              {property.onboardingChecklist.map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="grid size-5 place-items-center rounded-full bg-accent text-primary">
                    <Check className="size-3.5" />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section variants={dashboardFade} whileHover={{ y: -2 }} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-foreground">
              <LockKeyhole className="size-4 text-primary" />
              <h2 className="font-semibold">Privacidade por defeito</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Os documentos expiram automaticamente e o senhorio escolhe que campos pedir antes de partilhar o link.
            </p>
          </motion.section>
        </aside>

        <section className="space-y-6">
          <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <motion.div variants={dashboardFade} whileHover={{ y: -2 }}>
            <Card className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Badge variant="outline" className="mb-3 rounded-full bg-slate-50 text-slate-600">
                      Resumo
                    </Badge>
                    <CardTitle className="text-2xl tracking-tight text-foreground">
                      Candidaturas do imóvel
                    </CardTitle>
                  </div>
                  <Link
                    href={APP_ROUTES.propertyApplication(property.slug)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-transparent px-3 text-sm font-medium transition-colors hover:bg-slate-50"
                  >
                    Ver página pública
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <Home className="mb-3 size-5 text-primary" />
                    <p className="text-2xl font-semibold text-foreground">{propertyType.toUpperCase()}</p>
                    <p className="text-sm text-slate-500">Tipologia</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <MapPin className="mb-3 size-5 text-primary" />
                    <p className="text-2xl font-semibold text-foreground">{property.municipality}</p>
                    <p className="text-sm text-slate-500">Localidade</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <CalendarClock className="mb-3 size-5 text-primary" />
                    <p className="text-2xl font-semibold text-foreground">{property.applicationCount}</p>
                    <p className="text-sm text-slate-500">Interessados</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            </motion.div>

            <motion.div variants={dashboardFade} whileHover={{ y: -2 }}>
            <Card className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Sparkles className="size-4 text-primary" />
                  Critérios pedidos
                </div>
                <div className="mt-5 space-y-3 text-sm text-slate-700">
                  {property.formFields.map((field) => (
                    <div key={field.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                      <span>{field.label}</span>
                      <Check className="size-4 text-primary" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            </motion.div>
          </div>

          <motion.section variants={dashboardFade} className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-foreground">Interessados recebidos</h2>
                <p className="text-sm text-slate-500">Dados estruturados para deixar o WhatsApp respirar.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input className="h-9 pl-9" placeholder="Pesquisar interessado" />
                </div>
                <Tabs defaultValue="todos">
                  <TabsList className="h-9">
                    <TabsTrigger value="todos">Todos</TabsTrigger>
                    <TabsTrigger value="novos">Novos</TabsTrigger>
                    <TabsTrigger value="visitas">Visitas</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            <motion.div variants={dashboardStagger} className="divide-y">
              {applications.map((applicant) => (
                <motion.article key={applicant.id} variants={dashboardFade} whileHover={{ backgroundColor: "rgba(248, 250, 252, 0.7)" }} className="grid gap-4 p-5 transition-colors xl:grid-cols-[1fr_180px_160px] xl:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-foreground">{applicant.applicantName}</h3>
                      <Badge variant="outline" className="rounded-full bg-white">
                        {submissionTypeLabels[applicant.submissionType]}
                      </Badge>
                      <Badge variant={applicant.documentsStatus === "Completo" ? "secondary" : "outline"} className="rounded-full">
                        {applicant.documentsStatus}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{applicant.message}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                        <Building2 className="size-3.5" />
                        {applicant.household}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                        <Mail className="size-3.5" />
                        {applicant.employmentStatus}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                        <KeyRound className="size-3.5" />
                        {applicant.hasGuarantor ? "Com fiador" : "Sem fiador"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Rendimento</p>
                    <p className="font-semibold text-foreground">{formatCurrency(applicant.monthlyIncome)}/mês</p>
                  </div>

                  <div className="flex items-center gap-2 xl:justify-end">
                    <Badge className="rounded-full bg-slate-100 text-slate-700 hover:bg-slate-100">{statusLabels[applicant.status]}</Badge>
                    <Button size="icon" variant="outline" className="bg-transparent" aria-label={`Responder a ${applicant.applicantName}`}>
                      <MessageSquareText className="size-4" />
                    </Button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </motion.section>
        </section>
        </motion.div>
      </div>
    </motion.main>
  )
}
