import { createServerSupabaseClient } from "@/lib/supabase/server"

const bucketName = "property-images"
const maxImagesPerProperty = 12
const maxFileSize = 5 * 1024 * 1024
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"])

type ImageRow = {
  id: string
  property_id: string
  storage_path: string
  alt_text: string | null
  position: number
}

function safeFileName(name: string) {
  const fallback = "foto-imovel"
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)

  return cleaned || fallback
}

function imageResponse(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>, images: ImageRow[]) {
  return images.map((image) => ({
    id: image.id,
    propertyId: image.property_id,
    storagePath: image.storage_path,
    altText: image.alt_text,
    position: image.position,
    url: supabase.storage.from(bucketName).getPublicUrl(image.storage_path).data.publicUrl,
  }))
}

async function getUserClientAndProperty(id: string) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { response: Response.json({ error: "Precisa de iniciar sessão." }, { status: 401 }), supabase: null }
  }

  const { data: property, error } = await supabase
    .from("properties")
    .select("id")
    .eq("id", id)
    .single<{ id: string }>()

  if (error || !property) {
    return { response: Response.json({ error: "Imóvel não encontrado ou sem permissão." }, { status: 404 }), supabase: null }
  }

  return { response: null, supabase }
}

async function getOrderedImages(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>, propertyId: string) {
  const { data, error } = await supabase
    .from("property_images")
    .select("id,property_id,storage_path,alt_text,position")
    .eq("property_id", propertyId)
    .order("position", { ascending: true })
    .returns<ImageRow[]>()

  if (error) throw new Error(error.message)

  return data ?? []
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const { response, supabase } = await getUserClientAndProperty(id)

  if (response || !supabase) return response

  const formData = await request.formData().catch(() => null)

  if (!formData) {
    return Response.json({ error: "Pedido inválido." }, { status: 400 })
  }

  const files = formData.getAll("images").filter((item): item is File => item instanceof File && item.size > 0)
  const clientIds = formData.getAll("clientIds").map((item) => String(item))

  if (!files.length) {
    return Response.json({ images: imageResponse(supabase, await getOrderedImages(supabase, id)) })
  }

  const existingImages = await getOrderedImages(supabase, id)

  if (existingImages.length + files.length > maxImagesPerProperty) {
    return Response.json({ error: `Pode carregar no máximo ${maxImagesPerProperty} fotografias por imóvel.` }, { status: 422 })
  }

  for (const file of files) {
    if (!allowedMimeTypes.has(file.type)) {
      return Response.json({ error: "Só pode carregar imagens JPG, PNG ou WebP." }, { status: 422 })
    }

    if (file.size > maxFileSize) {
      return Response.json({ error: "Cada fotografia pode ter no máximo 5MB." }, { status: 422 })
    }
  }

  const uploadedRows: Array<ImageRow & { clientId: string | null }> = []
  const uploadedPaths: string[] = []

  for (const [index, file] of files.entries()) {
    const storagePath = `${id}/${crypto.randomUUID()}-${safeFileName(file.name)}`
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      if (uploadedPaths.length) {
        await supabase.storage.from(bucketName).remove(uploadedPaths)
      }
      return Response.json({ error: "Não foi possível carregar as fotografias.", details: uploadError.message }, { status: 400 })
    }

    uploadedPaths.push(storagePath)

    const { data: imageRow, error: insertError } = await supabase
      .from("property_images")
      .insert({
        property_id: id,
        storage_path: storagePath,
        alt_text: `Fotografia do imóvel ${index + 1}`,
        position: existingImages.length + index,
      })
      .select("id,property_id,storage_path,alt_text,position")
      .single<ImageRow>()

    if (insertError || !imageRow) {
      await supabase.storage.from(bucketName).remove(uploadedPaths)
      return Response.json({ error: "Não foi possível guardar as fotografias.", details: insertError?.message }, { status: 400 })
    }

    uploadedRows.push({ ...imageRow, clientId: clientIds[index] ?? null })
  }

  const images = await getOrderedImages(supabase, id)

  return Response.json({
    images: imageResponse(supabase, images),
    uploaded: uploadedRows.map((image) => ({
      id: image.id,
      clientId: image.clientId,
      url: supabase.storage.from(bucketName).getPublicUrl(image.storage_path).data.publicUrl,
    })),
  })
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const { response, supabase } = await getUserClientAndProperty(id)

  if (response || !supabase) return response

  const payload = (await request.json().catch(() => null)) as { imageIds?: unknown } | null
  const imageIds = Array.isArray(payload?.imageIds) ? payload.imageIds.map((imageId) => String(imageId)) : []

  if (!imageIds.length) {
    return Response.json({ error: "Indique a ordem das fotografias." }, { status: 422 })
  }

  const currentImages = await getOrderedImages(supabase, id)
  const currentIds = new Set(currentImages.map((image) => image.id))
  const uniqueImageIds = Array.from(new Set(imageIds)).filter((imageId) => currentIds.has(imageId))

  if (uniqueImageIds.length !== currentImages.length) {
    return Response.json({ error: "A lista de fotografias não corresponde às imagens do imóvel." }, { status: 422 })
  }

  const updates = await Promise.all(
    uniqueImageIds.map((imageId, position) =>
      supabase
        .from("property_images")
        .update({ position, updated_at: new Date().toISOString() })
        .eq("id", imageId)
        .eq("property_id", id)
    )
  )

  const updateError = updates.find((item) => item.error)?.error

  if (updateError) {
    return Response.json({ error: "Não foi possível reordenar as fotografias.", details: updateError.message }, { status: 400 })
  }

  return Response.json({ images: imageResponse(supabase, await getOrderedImages(supabase, id)) })
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const { response, supabase } = await getUserClientAndProperty(id)

  if (response || !supabase) return response

  const payload = (await request.json().catch(() => null)) as { imageIds?: unknown } | null
  const imageIds = Array.isArray(payload?.imageIds) ? payload.imageIds.map((imageId) => String(imageId)) : []

  if (!imageIds.length) {
    return Response.json({ images: imageResponse(supabase, await getOrderedImages(supabase, id)) })
  }

  const { data: images, error: imagesError } = await supabase
    .from("property_images")
    .select("id,property_id,storage_path,alt_text,position")
    .eq("property_id", id)
    .in("id", imageIds)
    .returns<ImageRow[]>()

  if (imagesError) {
    return Response.json({ error: "Não foi possível localizar as fotografias.", details: imagesError.message }, { status: 400 })
  }

  const paths = (images ?? []).map((image) => image.storage_path)

  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(bucketName).remove(paths)
    if (storageError) {
      return Response.json({ error: "Não foi possível remover as fotografias.", details: storageError.message }, { status: 400 })
    }
  }

  const { error: deleteError } = await supabase
    .from("property_images")
    .delete()
    .eq("property_id", id)
    .in("id", imageIds)

  if (deleteError) {
    return Response.json({ error: "Não foi possível atualizar a galeria.", details: deleteError.message }, { status: 400 })
  }

  const orderedImages = await getOrderedImages(supabase, id)
  await Promise.all(
    orderedImages.map((image, position) =>
      supabase
        .from("property_images")
        .update({ position, updated_at: new Date().toISOString() })
        .eq("id", image.id)
        .eq("property_id", id)
    )
  )

  return Response.json({ images: imageResponse(supabase, await getOrderedImages(supabase, id)) })
}
