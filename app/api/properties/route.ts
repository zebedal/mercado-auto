import { normalizeRequiredDocumentKinds } from "@/lib/application-documents"
import { canPublishAnotherProperty } from "@/lib/billing"
import { createServerSupabaseClient } from "@/lib/supabase/server"

const propertyKinds = new Set(["apartment", "house", "room", "studio"])
const applicationModes = new Set(["interest_first", "full_application", "both"])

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

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
}

function requiredString(payload: Record<string, unknown>, field: string, label: string, errors: Record<string, string>) {
  const value = cleanText(payload[field])

  if (!value) {
    errors[field] = `${label} é obrigatório.`
  }

  return value
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão para criar um imóvel." }, { status: 401 })
  }

  const payload = await request.json().catch(() => null) as Record<string, unknown> | null

  if (!payload) {
    return Response.json({ error: "Pedido inválido." }, { status: 400 })
  }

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

  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "Corrija os campos assinalados.", errors }, { status: 422 })
  }

  const { data: organizationId, error: organizationError } = await supabase.rpc("ensure_owner_organization")

  if (organizationError || !organizationId) {
    return Response.json(
      {
        error: "Não foi possível preparar a sua conta para criar imóveis.",
        details: organizationError?.message ?? "A função ensure_owner_organization não devolveu uma organização.",
      },
      { status: 400 }
    )
  }

  const planLimit = await canPublishAnotherProperty(supabase, organizationId)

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

  const baseSlug = slugify(`${title}-${locality}`) || `imovel-${Date.now()}`
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .insert({
      organization_id: organizationId,
      title,
      slug,
      status: "published",
      published_at: new Date().toISOString(),
      application_mode: applicationMode,
      kind,
      typology,
      address_line: optionalText(payload.addressLine),
      locality,
      municipality: optionalText(payload.municipality),
      district,
      postal_code: optionalText(payload.postalCode),
      rent_monthly: rentMonthly,
      deposit_months: depositMonths,
      available_from: optionalText(payload.availableFrom),
      bedrooms: parseInteger(payload.bedrooms),
      bathrooms: parseInteger(payload.bathrooms),
      area_sqm: areaSqm,
      description: optionalText(payload.description),
      public_notes: optionalText(payload.publicNotes),
      required_document_kinds: requiredDocumentKinds,
    })
    .select("id, slug")
    .single()

  if (propertyError) {
    return Response.json({ error: "Não foi possível criar o imóvel.", details: propertyError.message }, { status: 400 })
  }

  return Response.json({ property })
}
