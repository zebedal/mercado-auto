import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, BriefcaseBusiness, CalendarClock, CheckCircle2, Euro, FileText, Home, Mail, Phone, Users } from "lucide-react"

import { ApplicationDetailActions } from "@/components/application-detail-actions"
import { ApplicationDetailTour } from "@/components/application-detail-tour"
import { CopyableInfoItem } from "@/components/copyable-info-item"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { APP_ROUTES } from "@/lib/routes"
import { statusLabels, submissionTypeLabels } from "@/lib/mock-data"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import type { ApplicationStatus, RentalApplication, SubmissionType } from "@/lib/types"

type ApplicationRow = {
  id: string
  property_id: string
  status: ApplicationStatus
  submission_type: SubmissionType
  applicant_full_name: string
  applicant_email: string
  applicant_phone: string | null
  household_summary: string | null
  monthly_income: number | null
  employment_status: string | null
  has_guarantor: boolean | null
  desired_move_in_date: string | null
  message: string | null
  internal_notes: string | null
  last_contacted_at: string | null
  answers: { documents_status?: RentalApplication["documentsStatus"], requested_documents?: string[], uploaded_documents?: string[] } | null
  submitted_at: string
}

type PropertyRow = {
  id: string
  title: string
  slug: string
}

type ApplicationNoteRow = {
  id: string
  metadata: { text?: string } | null
  created_at: string
}

function formatCurrency(value: number | null) {
  if (value === null) return "—"

  return new Intl.NumberFormat("pt-PT", {
    currency: "EUR",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value)
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value))
}

export default async function ApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams?: Promise<{ imovel?: string }>
}) {
  const [{ id }, resolvedSearchParams] = await Promise.all([params, searchParams])
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`${APP_ROUTES.login}?next=${encodeURIComponent(APP_ROUTES.applicationDetail(id))}`)
  }

  const { data: application, error } = await supabase
    .from("rental_applications")
    .select("id,property_id,status,submission_type,applicant_full_name,applicant_email,applicant_phone,household_summary,monthly_income,employment_status,has_guarantor,desired_move_in_date,message,internal_notes,last_contacted_at,answers,submitted_at")
    .eq("id", id)
    .single<ApplicationRow>()

  if (error || !application) {
    notFound()
  }

  const [{ data: property }, { data: eventNotes }] = await Promise.all([
    supabase
      .from("properties")
      .select("id,title,slug")
      .eq("id", application.property_id)
      .single<PropertyRow>(),
    supabase
      .from("application_events")
      .select("id,metadata,created_at")
      .eq("application_id", application.id)
      .eq("event_type", "note")
      .order("created_at", { ascending: false })
      .returns<ApplicationNoteRow[]>(),
  ])

  const notes = [
    ...(eventNotes ?? []).map((note) => ({
      id: note.id,
      createdAt: note.created_at,
      text: note.metadata?.text ?? "",
    })).filter((note) => note.text),
    ...(application.internal_notes ? [{
      id: "legacy-internal-note",
      createdAt: application.last_contacted_at ?? application.submitted_at,
      isLegacy: true,
      text: application.internal_notes,
    }] : []),
  ]

  const uploadedDocuments = application.answers?.uploaded_documents ?? []
  const requestedDocuments = application.answers?.requested_documents ?? []
  const missingDocuments = requestedDocuments.filter((document) => !uploadedDocuments.includes(document))
  const missingFields = [
    application.household_summary ? null : "Composição do agregado",
    application.monthly_income === null ? "Rendimento mensal" : null,
    application.employment_status ? null : "Situação profissional",
    application.desired_move_in_date ? null : "Data pretendida de entrada",
  ].filter((item): item is string => Boolean(item))
  const missingInformation = [...missingFields, ...missingDocuments]
  const dashboardHref = resolvedSearchParams?.imovel
    ? `${APP_ROUTES.dashboard}?imovel=${encodeURIComponent(resolvedSearchParams.imovel)}`
    : APP_ROUTES.dashboard

  return (
    <main className="min-h-screen bg-app-bg text-foreground">
      <header className="border-b border-app-border bg-app-surface/82 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1180px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href={dashboardHref} className="inline-flex items-center gap-2 text-sm font-medium text-app-text-muted transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            Voltar ao dashboard
          </Link>
          <div className="flex items-center gap-2">
            <ApplicationDetailTour />
            {property ? (
              <Link href={APP_ROUTES.propertyApplication(property.slug)} className="text-sm font-medium text-primary hover:underline">
                Ver imóvel público
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div data-tour="application-detail-header" className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="rounded-full bg-app-surface">{submissionTypeLabels[application.submission_type]}</Badge>
              <Badge className="rounded-full bg-state-success-bg text-state-success-fg hover:bg-state-success-bg">{statusLabels[application.status]}</Badge>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{application.applicant_full_name}</h1>
            <p className="mt-2 text-sm text-app-text-subtle">Recebido em {formatDateTime(application.submitted_at)}</p>
            {application.last_contacted_at ? (
              <p className="mt-1 text-sm text-app-text-subtle">Último contacto registado em {formatDateTime(application.last_contacted_at)}</p>
            ) : null}
          </div>
          {property ? (
            <div className="rounded-3xl border border-app-border bg-app-surface px-4 py-3 text-sm shadow-sm">
              <p className="text-app-text-subtle">Imóvel</p>
              <p className="font-semibold">{property.title}</p>
            </div>
          ) : null}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <aside className="order-1 lg:order-2">
            <ApplicationDetailActions
              applicantName={application.applicant_full_name}
              applicationId={application.id}
              status={application.status}
              applicantEmail={application.applicant_email}
              documentsStatus={application.answers?.documents_status}
              lastContactedAt={application.last_contacted_at}
              missingInformation={missingInformation}
              notes={notes}
              propertyTitle={property?.title ?? "imóvel"}
              submissionType={application.submission_type}
              sections={["actions"]}
            />
          </aside>

          <Card data-tour="application-detail-summary" className="order-2 rounded-[2rem] border-app-border bg-app-surface shadow-sm lg:order-1 lg:row-span-2">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-xl font-semibold tracking-tight">Resumo da candidatura</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <CopyableInfoItem dataTour="application-detail-contact" kind="email" label="Email" value={application.applicant_email} />
                <CopyableInfoItem kind="phone" label="Telefone" value={application.applicant_phone ?? "—"} />
                <InfoItem icon={Users} label="Agregado" value={application.household_summary ?? "—"} />
                <InfoItem icon={Euro} label="Rendimento" value={`${formatCurrency(application.monthly_income)}/mês`} />
                <InfoItem icon={BriefcaseBusiness} label="Situação profissional" value={application.employment_status ?? "—"} />
                <InfoItem icon={CheckCircle2} label="Fiador" value={application.has_guarantor === null ? "—" : application.has_guarantor ? "Sim" : "Não / por confirmar"} />
                <InfoItem icon={CalendarClock} label="Entrada pretendida" value={application.desired_move_in_date ?? "—"} />
                <InfoItem icon={Home} label="Tipo" value={submissionTypeLabels[application.submission_type]} />
              </div>

              <div className="mt-6 rounded-3xl bg-app-surface-muted p-4">
                <p className="text-sm font-semibold">Mensagem</p>
                <p className="mt-2 text-sm leading-6 text-app-text-muted">{application.message || "Sem mensagem adicional."}</p>
              </div>

              <div data-tour="application-detail-documents" className="mt-6 rounded-3xl border border-app-border bg-app-surface p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <FileText className="size-4 text-primary" />
                  Documentos
                </div>
                <p className="mt-2 text-sm text-app-text-subtle">Estado: {application.answers?.documents_status ?? "Sem documentos"}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {uploadedDocuments.length ? uploadedDocuments.map((document) => (
                    <div key={document} className="rounded-2xl bg-app-surface-muted px-3 py-2 text-sm font-medium text-app-text-strong">
                      {document}
                    </div>
                  )) : (
                    <div className="rounded-2xl bg-app-surface-muted px-3 py-3 text-sm text-app-text-subtle sm:col-span-2">
                      Nenhum documento anexado.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <aside className="order-3 lg:order-2">
            <ApplicationDetailActions
              applicantName={application.applicant_full_name}
              applicationId={application.id}
              status={application.status}
              applicantEmail={application.applicant_email}
              documentsStatus={application.answers?.documents_status}
              lastContactedAt={application.last_contacted_at}
              missingInformation={missingInformation}
              notes={notes}
              propertyTitle={property?.title ?? "imóvel"}
              submissionType={application.submission_type}
              sections={["notes"]}
            />
          </aside>
        </div>
      </section>
    </main>
  )
}

function InfoItem({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-app-border bg-app-surface p-4">
      <div className="flex items-center gap-2 text-sm text-app-text-subtle">
        <Icon className="size-4 text-primary" />
        {label}
      </div>
      <p className="mt-2 font-semibold text-foreground">{value}</p>
    </div>
  )
}
