import { createClient } from "@supabase/supabase-js"

import type { SubmissionType } from "@/lib/types"

const applicationDocumentsBucket = "application-documents"
const maxDocumentSizeBytes = 5 * 1024 * 1024
const allowedDocumentTypes = new Set(["application/pdf", "image/png", "image/jpeg"])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type DocumentKind = "income_proof" | "employment_contract" | "other"

const documentLabels: Record<DocumentKind, string> = {
  income_proof: "Recibos de vencimento",
  employment_contract: "Contrato de trabalho",
  other: "Mapa de responsabilidades",
}

function getText(formData: FormData, key: string) {
  const value = formData.get(key)

  return typeof value === "string" ? value.trim() : ""
}

function safeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase()
}

function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const key = serviceRoleKey || anonKey

  if (!supabaseUrl || !key) {
    return null
  }

  return {
    client: createClient(supabaseUrl, key, {
      auth: { persistSession: false },
    }),
    hasServiceRoleKey: Boolean(serviceRoleKey),
  }
}

export async function POST(request: Request) {
  const serverClient = createSupabaseServerClient()

  if (!serverClient) {
    return Response.json({ error: "Supabase não está configurado no servidor." }, { status: 500 })
  }

  const formData = await request.formData()
  const propertyId = getText(formData, "propertyId")
  const submissionType = getText(formData, "submissionType") as SubmissionType
  const applicantFullName = getText(formData, "applicantFullName")
  const applicantEmail = getText(formData, "applicantEmail")

  if (!propertyId || !applicantFullName || !applicantEmail) {
    return Response.json({ error: "Preencha nome, email e imóvel." }, { status: 400 })
  }

  if (applicantFullName.length < 3) {
    return Response.json({ error: "O nome deve ter pelo menos 3 caracteres." }, { status: 400 })
  }

  if (!emailPattern.test(applicantEmail)) {
    return Response.json({ error: "Indique um email válido." }, { status: 400 })
  }

  if (submissionType !== "interest" && submissionType !== "full_application") {
    return Response.json({ error: "Tipo de candidatura inválido." }, { status: 400 })
  }

  if (submissionType === "full_application") {
    const monthlyIncome = Number(getText(formData, "monthlyIncome"))

    if (!getText(formData, "householdSummary")) {
      return Response.json({ error: "Indique a composição do agregado." }, { status: 400 })
    }

    if (!Number.isFinite(monthlyIncome) || monthlyIncome < 0) {
      return Response.json({ error: "Indique o rendimento mensal líquido." }, { status: 400 })
    }

    if (!getText(formData, "employmentStatus")) {
      return Response.json({ error: "Indique a sua situação profissional." }, { status: 400 })
    }

    if (!getText(formData, "desiredMoveInDate")) {
      return Response.json({ error: "Indique a data pretendida de entrada." }, { status: 400 })
    }
  }

  const documents = Array.from(formData.entries()).flatMap(([key, value]) => {
    if (!key.startsWith("document:") || !(value instanceof File) || value.size === 0) {
      return []
    }

    const kind = key.replace("document:", "") as DocumentKind

    if (!(kind in documentLabels)) {
      return []
    }

    return [{ kind, file: value }]
  })

  if (documents.length > 0 && !serverClient.hasServiceRoleKey) {
    return Response.json(
      { error: "Para enviar documentos, falta configurar SUPABASE_SERVICE_ROLE_KEY no .env.local." },
      { status: 500 }
    )
  }

  for (const document of documents) {
    if (document.file.size > maxDocumentSizeBytes) {
      return Response.json({ error: `${documentLabels[document.kind]} excede o limite de 5 MB.` }, { status: 400 })
    }

    if (document.file.type && !allowedDocumentTypes.has(document.file.type)) {
      return Response.json({ error: `${documentLabels[document.kind]} deve ser PDF, JPG ou PNG.` }, { status: 400 })
    }
  }

  const applicationId = crypto.randomUUID()
  const isFullApplication = submissionType === "full_application"
  const monthlyIncome = getText(formData, "monthlyIncome")

  const { error: applicationError } = await serverClient.client.from("rental_applications").insert({
    id: applicationId,
    property_id: propertyId,
    status: isFullApplication ? "application_submitted" : "visit_requested",
    submission_type: submissionType,
    applicant_full_name: applicantFullName,
    applicant_email: applicantEmail,
    applicant_phone: getText(formData, "applicantPhone") || null,
    household_summary: getText(formData, "householdSummary") || null,
    monthly_income: isFullApplication && monthlyIncome ? Number(monthlyIncome) : null,
    employment_status: isFullApplication ? getText(formData, "employmentStatus") || null : null,
    has_guarantor: isFullApplication ? getText(formData, "hasGuarantor") === "true" : null,
    desired_move_in_date: getText(formData, "desiredMoveInDate") || null,
    message: getText(formData, "message") || null,
    answers: {
      source: "public_property_page",
      documents_status: documents.length > 0 ? "Completo" : isFullApplication ? "Falta comprovativo" : "Falta IRS",
      uploaded_documents: documents.map((document) => documentLabels[document.kind]),
    },
  })

  if (applicationError) {
    return Response.json({ error: applicationError.message }, { status: 400 })
  }

  if (documents.length > 0) {
    const documentRows = []

    for (const document of documents) {
      const storagePath = `${propertyId}/${applicationId}/${document.kind}-${Date.now()}-${safeFileName(document.file.name)}`
      const { error: uploadError } = await serverClient.client.storage
        .from(applicationDocumentsBucket)
        .upload(storagePath, document.file, {
          contentType: document.file.type || "application/octet-stream",
          upsert: false,
        })

      if (uploadError) {
        return Response.json(
          { error: `A candidatura foi registada, mas não foi possível enviar ${documentLabels[document.kind]}. ${uploadError.message}` },
          { status: 500 }
        )
      }

      documentRows.push({
        application_id: applicationId,
        kind: document.kind,
        label: documentLabels[document.kind],
        storage_path: storagePath,
        mime_type: document.file.type || null,
        file_size_bytes: document.file.size,
      })
    }

    const { error: documentsError } = await serverClient.client.from("application_documents").insert(documentRows)

    if (documentsError) {
      return Response.json(
        { error: `A candidatura foi registada, mas os documentos não ficaram associados. ${documentsError.message}` },
        { status: 500 }
      )
    }
  }

  return Response.json({ id: applicationId })
}
