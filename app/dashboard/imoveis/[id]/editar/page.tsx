import { notFound, redirect } from "next/navigation"

import { DEFAULT_REQUIRED_DOCUMENT_KINDS, normalizeRequiredDocumentKinds } from "@/lib/application-documents"
import { NewPropertyForm } from "@/components/new-property-form"
import { APP_ROUTES } from "@/lib/routes"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import type { PropertyImage } from "@/lib/types"

type PropertyImageRow = {
  id: string
  property_id: string
  storage_path: string
  alt_text: string | null
  position: number
}

type PropertyRow = {
  id: string
  title: string
  application_mode: "interest_first" | "full_application" | "both"
  kind: "apartment" | "house" | "room" | "studio"
  typology: string
  address_line: string | null
  locality: string
  municipality: string | null
  district: string | null
  postal_code: string | null
  rent_monthly: number
  deposit_months: number
  available_from: string | null
  bedrooms: number | null
  bathrooms: number | null
  area_sqm: number | null
  description: string | null
  public_notes: string | null
  required_document_kinds: string[] | null
}

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`${APP_ROUTES.login}?next=${encodeURIComponent(APP_ROUTES.editProperty(id))}`)
  }

  const { data: property, error } = await supabase
    .from("properties")
    .select("id,title,application_mode,kind,typology,address_line,locality,municipality,district,postal_code,rent_monthly,deposit_months,available_from,bedrooms,bathrooms,area_sqm,description,public_notes,required_document_kinds")
    .eq("id", id)
    .single<PropertyRow>()

  if (error || !property) {
    notFound()
  }

  const { data: imageRows } = await supabase
    .from("property_images")
    .select("id,property_id,storage_path,alt_text,position")
    .eq("property_id", id)
    .order("position", { ascending: true })
    .returns<PropertyImageRow[]>()

  const initialImages: PropertyImage[] = (imageRows ?? []).map((image) => ({
    id: image.id,
    propertyId: image.property_id,
    storagePath: image.storage_path,
    altText: image.alt_text,
    position: image.position,
    url: supabase.storage.from("property-images").getPublicUrl(image.storage_path).data.publicUrl,
  }))

  return (
    <NewPropertyForm
      initialImages={initialImages}
      mode="edit"
      propertyId={property.id}
      userEmail={user.email ?? "Conta"}
      initialValues={{
        title: property.title,
        kind: property.kind,
        typology: property.typology,
        locality: property.locality,
        municipality: property.municipality ?? "",
        district: property.district ?? "",
        addressLine: property.address_line ?? "",
        postalCode: property.postal_code ?? "",
        rentMonthly: String(property.rent_monthly),
        depositMonths: String(property.deposit_months),
        availableFrom: property.available_from ?? "",
        bedrooms: property.bedrooms === null ? "" : String(property.bedrooms),
        bathrooms: property.bathrooms === null ? "" : String(property.bathrooms),
        areaSqm: property.area_sqm === null ? "" : String(property.area_sqm),
        applicationMode: property.application_mode,
        requiredDocuments: normalizeRequiredDocumentKinds(property.required_document_kinds ?? DEFAULT_REQUIRED_DOCUMENT_KINDS),
        description: property.description ?? "",
        publicNotes: property.public_notes ?? "",
      }}
    />
  )
}
