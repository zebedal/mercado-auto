import { normalizeRequiredDocumentKinds } from "@/lib/application-documents"
import { canPublishAnotherProperty } from "@/lib/billing"
import { createServerSupabaseClient } from "@/lib/supabase/server"

const propertyKinds = new Set(["apartment", "house", "room", "studio"])
const applicationModes = new Set(["interest_first", "full_application", "both"])
const propertyStatuses = new Set(["draft", "published", "paused", "archived"])

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function optionalText(value: unknown) {
  const text = cleanText(value)
  return text || null
}

function parseInteger(value: unknown) {
  const parsed = Number.parseInt(String(value ?? ""), 10)
  return Number.isFinite(parsed) ? parsed : null
}

function parseNumber(value: unknown) {
  const parsed = Number(String(value ?? ""))
  return Number.isFinite(parsed) ? parsed : null
}

function requiredString(payload: Record<string, unknown>, field: string, label: string, errors: Record<string, string>) {
  const value = cleanText(payload[field])

  if (!value) {
    errors[field] = `${label} é obrigatório.`
  }

  return value
}

function validatePropertyPayload(payload: Record<string, unknown>) {
  const errors: Record<string, string> = {}
  const title = requiredString(payload, "title", "O título", errors)
  const typology = requiredString(payload, "typology", "A tipologia", errors)
  const locality = requiredString(payload, "locality", "A localidade", errors)
  const district = requiredString(payload, "district", "O distrito", errors)
  const rentMonthly = parseInteger(payload.rentMonthly)
  const areaSqm = parseInteger(payload.areaSqm)
  const depositMonths = parseNumber(payload.depositMonths) ?? 1
  const kind = cleanText(payload.kind) || "apartment"
  const applicationMode = cleanText(payload.applicationMode) || "both"
  const requiredDocumentKinds = normalizeRequiredDocumentKinds(payload.requiredDocuments)

  if (!rentMonthly || rentMonthly <= 0) {
    errors.rentMonthly = "Indique uma renda mensal válida."
  }

  if (!areaSqm || areaSqm <= 0) {
    errors.areaSqm = "Indique uma área válida."
  }

  if (!propertyKinds.has(kind)) {
    errors.kind = "Escolha um tipo de imóvel válido."
  }

  if (!applicationModes.has(applicationMode)) {
    errors.applicationMode = "Escolha um modo de candidatura válido."
  }

  return {
    errors,
    values: {
      title,
      typology,
      locality,
      district,
      rentMonthly,
      areaSqm,
      depositMonths,
      kind,
      applicationMode,
      requiredDocumentKinds,
    },
  }
}

async function getUserOrUnauthorized() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { response: Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 }), supabase: null }
  }

  return { response: null, supabase }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const { response, supabase } = await getUserOrUnauthorized()

  if (response || !supabase) return response

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null

  if (!payload) {
    return Response.json({ error: "Pedido inválido." }, { status: 400 })
  }

  const status = cleanText(payload.status)
  const isStatusOnlyUpdate = Boolean(status) && Object.keys(payload).every((key) => key === "status")

  if (isStatusOnlyUpdate) {
    if (!propertyStatuses.has(status)) {
      return Response.json({ error: "Estado inválido." }, { status: 422 })
    }

    if (status === "published") {
      const { data: currentProperty, error: currentPropertyError } = await supabase
        .from("properties")
        .select("id,status,organization_id")
        .eq("id", id)
        .single<{ id: string; status: string; organization_id: string }>()

      if (currentPropertyError || !currentProperty) {
        return Response.json({ error: "Imóvel não encontrado." }, { status: 404 })
      }

      if (currentProperty.status !== "published") {
        const planLimit = await canPublishAnotherProperty(supabase, currentProperty.organization_id)

        if (!planLimit.allowed) {
          return Response.json(
            {
              error: "Atingiu o limite de imóveis publicados do seu plano.",
              details: `O plano atual permite ${planLimit.activePropertyLimit} imóvel${planLimit.activePropertyLimit === 1 ? "" : "is"} publicado${planLimit.activePropertyLimit === 1 ? "" : "s"}. Arquive um imóvel ou escolha um plano superior.`,
              code: "plan_limit_reached",
              planId: planLimit.planId,
              limit: planLimit.activePropertyLimit,
              current: planLimit.currentPublishedProperties,
            },
            { status: 402 }
          )
        }
      }
    }

    const updatePayload: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (status === "published") {
      updatePayload.published_at = new Date().toISOString()
    }

    const { data: property, error } = await supabase
      .from("properties")
      .update(updatePayload)
      .eq("id", id)
      .select("id, slug, status")
      .single()

    if (error) {
      return Response.json({ error: "Não foi possível atualizar o estado do imóvel.", details: error.message }, { status: 400 })
    }

    return Response.json({ property })
  }

  const { errors, values } = validatePropertyPayload(payload)

  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "Corrija os campos assinalados.", errors }, { status: 422 })
  }

  const { data: property, error } = await supabase
    .from("properties")
    .update({
      title: values.title,
      application_mode: values.applicationMode,
      kind: values.kind,
      typology: values.typology,
      address_line: optionalText(payload.addressLine),
      locality: values.locality,
      municipality: optionalText(payload.municipality),
      district: values.district,
      postal_code: optionalText(payload.postalCode),
      rent_monthly: values.rentMonthly,
      deposit_months: values.depositMonths,
      available_from: optionalText(payload.availableFrom),
      bedrooms: parseInteger(payload.bedrooms),
      bathrooms: parseInteger(payload.bathrooms),
      area_sqm: values.areaSqm,
      description: optionalText(payload.description),
      public_notes: optionalText(payload.publicNotes),
      required_document_kinds: values.requiredDocumentKinds,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id, slug, status")
    .single()

  if (error) {
    return Response.json({ error: "Não foi possível atualizar o imóvel.", details: error.message }, { status: 400 })
  }

  return Response.json({ property })
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const { response, supabase } = await getUserOrUnauthorized()

  if (response || !supabase) return response

  const [{ data: propertyImages }, { data: applicationDocuments }] = await Promise.all([
    supabase
      .from("property_images")
      .select("storage_path")
      .eq("property_id", id)
      .returns<Array<{ storage_path: string }>>(),
    supabase
      .from("application_documents")
      .select("storage_path,rental_applications!inner(property_id)")
      .eq("rental_applications.property_id", id)
      .returns<Array<{ storage_path: string }>>(),
  ])

  const propertyImagePaths = (propertyImages ?? []).map((image) => image.storage_path)
  const applicationDocumentPaths = (applicationDocuments ?? []).map((document) => document.storage_path)

  if (propertyImagePaths.length) {
    const { error: storageError } = await supabase.storage.from("property-images").remove(propertyImagePaths)
    if (storageError) {
      return Response.json({ error: "Não foi possível remover as fotografias do imóvel.", details: storageError.message }, { status: 400 })
    }
  }

  if (applicationDocumentPaths.length) {
    const { error: documentsStorageError } = await supabase.storage.from("application-documents").remove(applicationDocumentPaths)
    if (documentsStorageError) {
      return Response.json({ error: "Não foi possível remover documentos associados ao imóvel.", details: documentsStorageError.message }, { status: 400 })
    }
  }

  const { data: property, error } = await supabase
    .from("properties")
    .delete()
    .eq("id", id)
    .select("id, slug, status")
    .single()

  if (error) {
    return Response.json({ error: "Não foi possível apagar o imóvel.", details: error.message }, { status: 400 })
  }

  return Response.json({ property })
}
