import { createClient } from "@supabase/supabase-js"

function createSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    return null
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

function missingConfigResponse() {
  return Response.json(
    { error: "Para usar favoritos, falta configurar SUPABASE_SERVICE_ROLE_KEY no .env.local." },
    { status: 500 }
  )
}

export async function GET(request: Request) {
  const supabase = createSupabaseAdminClient()

  if (!supabase) {
    return missingConfigResponse()
  }

  const url = new URL(request.url)
  const propertyId = url.searchParams.get("propertyId") ?? ""
  const visitorId = url.searchParams.get("visitorId") ?? ""

  if (!isUuid(propertyId) || !isUuid(visitorId)) {
    return Response.json({ favorited: false })
  }

  const { data, error } = await supabase
    .from("property_favorites")
    .select("id")
    .eq("property_id", propertyId)
    .eq("visitor_id", visitorId)
    .maybeSingle()

  if (error) {
    return Response.json({ error: error.message }, { status: 400 })
  }

  return Response.json({ favorited: Boolean(data) })
}

export async function POST(request: Request) {
  const supabase = createSupabaseAdminClient()

  if (!supabase) {
    return missingConfigResponse()
  }

  const body = (await request.json().catch(() => null)) as {
    propertyId?: string
    visitorId?: string
    favorited?: boolean
  } | null

  const propertyId = body?.propertyId ?? ""
  const visitorId = body?.visitorId ?? ""
  const favorited = Boolean(body?.favorited)

  if (!isUuid(propertyId) || !isUuid(visitorId)) {
    return Response.json({ error: "Pedido inválido." }, { status: 400 })
  }

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id,status")
    .eq("id", propertyId)
    .single()

  if (propertyError || !property || property.status !== "published") {
    return Response.json({ error: "Imóvel indisponível." }, { status: 404 })
  }

  if (favorited) {
    const { error } = await supabase
      .from("property_favorites")
      .upsert(
        { property_id: propertyId, visitor_id: visitorId },
        { onConflict: "property_id,visitor_id" }
      )

    if (error) {
      return Response.json({ error: error.message }, { status: 400 })
    }

    return Response.json({ favorited: true })
  }

  const { error } = await supabase
    .from("property_favorites")
    .delete()
    .eq("property_id", propertyId)
    .eq("visitor_id", visitorId)

  if (error) {
    return Response.json({ error: error.message }, { status: 400 })
  }

  return Response.json({ favorited: false })
}
