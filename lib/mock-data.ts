import { DEFAULT_REQUIRED_DOCUMENT_KINDS } from "@/lib/application-documents"
import type { ApplicationStatus, RentalApplication, RentalProperty } from "@/lib/types"

export const statusLabels: Record<ApplicationStatus, string> = {
  new: "Novo",
  reviewing: "Contactado",
  visit_requested: "Pedido de visita",
  visit_scheduled: "Pedido de visita",
  visited: "Pedido de visita",
  invited_to_apply: "Informação pedida",
  application_submitted: "Candidatura recebida",
  shortlisted: "Selecionado",
  rejected: "Recusado",
  accepted: "Escolhido",
  withdrawn: "Retirado",
}


export const applicationModeLabels = {
  interest_first: "Pedidos de visita primeiro",
  full_application: "Candidaturas completas desde o início",
  both: "Interessado escolhe o próximo passo",
} as const

export const submissionTypeLabels = {
  interest: "Pedido de visita",
  full_application: "Candidatura completa",
} as const

export const casaProntaMock = {
  organization: {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Almada Rentals",
    kind: "landlord",
    plan: "Starter",
  },
  properties: [
    {
      id: "22222222-2222-4222-8222-222222222222",
      title: "T2 em Almada",
      slug: "t2-almada-cova-da-piedade",
      status: "published",
      applicationMode: "both",
      typology: "T2",
      locality: "Cova da Piedade",
      municipality: "Almada",
      rentMonthly: 950,
      depositMonths: 2,
      availableFrom: "2026-08-01",
      areaSqm: 78,
      requiredDocumentKinds: DEFAULT_REQUIRED_DOCUMENT_KINDS,
      imageUrls: [
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=2200&q=88",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=86",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=86",
        "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1800&q=86",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=86",
      ],
      applicationCount: 24,
      formFields: [
        { id: "contact", label: "Contacto", kind: "short_text", required: true, position: 1 },
        { id: "household", label: "Agregado", kind: "short_text", required: true, position: 2 },
        { id: "income", label: "Rendimento", kind: "currency", required: true, position: 3 },
        { id: "guarantor", label: "Fiador", kind: "boolean", required: false, position: 4 },
        { id: "move-in", label: "Disponibilidade", kind: "date", required: true, position: 5 },
      ],
      onboardingChecklist: [
        "Página pública pronta para partilhar",
        "Formulário com dados essenciais",
        "Documentos recebidos num só lugar",
        "Estados para acompanhar cada interessado",
      ],
    },
  ] satisfies RentalProperty[],
  applications: [
    {
      id: "33333333-3333-4333-8333-333333333331",
      propertyId: "22222222-2222-4222-8222-222222222222",
      applicantName: "Mariana Costa",
      household: "Casal sem filhos",
      monthlyIncome: 2650,
      employmentStatus: "Contrato sem termo",
      hasGuarantor: true,
      status: "visit_scheduled",
      submissionType: "full_application",
      documentsStatus: "Completo",
      message: "Disponibilidade para entrada no início de agosto.",
      submittedAt: "2026-07-20T09:32:00+01:00",
    },
    {
      id: "33333333-3333-4333-8333-333333333332",
      propertyId: "22222222-2222-4222-8222-222222222222",
      applicantName: "Rui Fernandes",
      household: "1 pessoa",
      monthlyIncome: 1780,
      employmentStatus: "Recibos verdes",
      hasGuarantor: false,
      status: "visit_requested",
      submissionType: "interest",
      documentsStatus: "Falta IRS",
      message: "Procura contrato de 12 meses, entrada imediata.",
      submittedAt: "2026-07-20T10:11:00+01:00",
    },
    {
      id: "33333333-3333-4333-8333-333333333333",
      propertyId: "22222222-2222-4222-8222-222222222222",
      applicantName: "Inês Matos",
      household: "Casal + 1 criança",
      monthlyIncome: 3120,
      employmentStatus: "Efetivos",
      hasGuarantor: true,
      status: "reviewing",
      submissionType: "full_application",
      documentsStatus: "Completo",
      message: "Quer visitar ao fim do dia durante a semana.",
      submittedAt: "2026-07-20T11:48:00+01:00",
    },
  ] satisfies RentalApplication[],
}
