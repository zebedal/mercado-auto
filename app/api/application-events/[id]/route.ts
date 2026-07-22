import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 })
  }

  const { data: event, error } = await supabase
    .from("application_events")
    .delete()
    .eq("id", id)
    .eq("event_type", "note")
    .select("id")
    .single()

  if (error || !event) {
    return Response.json({ error: "Não foi possível apagar a nota.", details: error?.message }, { status: 400 })
  }

  return Response.json({ deleted: true })
}
