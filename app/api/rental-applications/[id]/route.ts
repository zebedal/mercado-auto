import { createServerSupabaseClient } from "@/lib/supabase/server"

const applicationStatuses = new Set([
  "new",
  "reviewing",
  "visit_requested",
  "visit_scheduled",
  "visited",
  "invited_to_apply",
  "application_submitted",
  "shortlisted",
  "rejected",
  "accepted",
  "withdrawn",
])

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 })
  }

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const status = cleanText(payload?.status)
  const internalNotes = typeof payload?.internalNotes === "string" ? payload.internalNotes.trim() : undefined
  const hasLastContactedAt = Boolean(payload) && Object.prototype.hasOwnProperty.call(payload, "lastContactedAt")
  const lastContactedAt = cleanText(payload?.lastContactedAt)
  const updatePayload: Record<string, unknown> = { updated_at: new Date().toISOString() }

  if (status) {
    if (!applicationStatuses.has(status)) {
      return Response.json({ error: "Estado inválido." }, { status: 422 })
    }

    updatePayload.status = status
  }

  if (typeof internalNotes === "string") {
    updatePayload.internal_notes = internalNotes || null
  }

  if (hasLastContactedAt) {
    if (payload?.lastContactedAt === null || lastContactedAt === "") {
      updatePayload.last_contacted_at = null
    } else {
      const contactDate = new Date(lastContactedAt)

      if (Number.isNaN(contactDate.getTime())) {
        return Response.json({ error: "Data de contacto inválida." }, { status: 422 })
      }

      updatePayload.last_contacted_at = contactDate.toISOString()
    }
  }

  if (Object.keys(updatePayload).length === 1) {
    return Response.json({ error: "Nada para atualizar." }, { status: 422 })
  }

  const { data: application, error } = await supabase
    .from("rental_applications")
    .update(updatePayload)
    .eq("id", id)
    .select("id, status, internal_notes, last_contacted_at")
    .single()

  if (error) {
    return Response.json({ error: "Não foi possível atualizar o interessado.", details: error.message }, { status: 400 })
  }

  return Response.json({ application })
}


export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 })
  }

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const note = cleanText(payload?.note)

  if (!note) {
    return Response.json({ error: "Escreva uma nota antes de guardar." }, { status: 422 })
  }

  if (note.length > 2000) {
    return Response.json({ error: "A nota é demasiado longa. Use no máximo 2000 caracteres." }, { status: 422 })
  }

  const { data: application, error: applicationError } = await supabase
    .from("rental_applications")
    .select("id")
    .eq("id", id)
    .single()

  if (applicationError || !application) {
    return Response.json({ error: "Interessado não encontrado." }, { status: 404 })
  }

  const { data: event, error } = await supabase
    .from("application_events")
    .insert({
      actor_id: user.id,
      application_id: id,
      event_type: "note",
      metadata: { text: note },
    })
    .select("id, application_id, event_type, metadata, created_at")
    .single()

  if (error) {
    return Response.json({ error: "Não foi possível adicionar a nota.", details: error.message }, { status: 400 })
  }

  return Response.json({ note: event }, { status: 201 })
}
