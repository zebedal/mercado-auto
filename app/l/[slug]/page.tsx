import { redirect } from "next/navigation"

import { APP_ROUTES } from "@/lib/routes"

type LegacyPropertyPageProps = {
  params: Promise<{ slug: string }>
}

export default async function LegacyPropertyPage({ params }: LegacyPropertyPageProps) {
  const { slug } = await params
  redirect(APP_ROUTES.propertyApplication(slug))
}
