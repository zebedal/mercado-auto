import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PropertyApplicationShell } from "@/components/property-application-shell"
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

  return <PropertyApplicationShell property={property} source={source} />
}
