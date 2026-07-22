import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PropertyApplicationShell } from "@/components/property-application-shell"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { getPublicPropertyBySlug } from "@/lib/supabase-data"

type PropertyPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const { slug } = await params
  const { property } = await getPublicPropertyBySlug(slug)

  if (!property) {
    return { title: "Imóvel não encontrado — CasaPronta" }
  }

  return {
    title: `${property.title} — CasaPronta`,
    description: `Pede visita ou envia candidatura para ${property.title} em ${property.locality}, ${property.municipality}.`,
  }
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { slug } = await params
  const { property, source } = await getPublicPropertyBySlug(slug)

  if (!property) {
    notFound()
  }

  let isOwnerPreview = false

  if (source === "supabase") {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      const { data: propertyOwner } = await supabase
        .from("properties")
        .select("organization_id")
        .eq("id", property.id)
        .maybeSingle<{ organization_id: string }>()

      if (propertyOwner?.organization_id) {
        const { data: isMember } = await supabase.rpc("is_org_member", {
          target_organization_id: propertyOwner.organization_id,
        })

        isOwnerPreview = Boolean(isMember)
      }
    }
  }

  return <PropertyApplicationShell isOwnerPreview={isOwnerPreview} property={property} source={source} />
}
