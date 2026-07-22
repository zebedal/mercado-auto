import { createClient } from "@supabase/supabase-js"

import { DEFAULT_REQUIRED_DOCUMENT_KINDS, normalizeRequiredDocumentKinds } from "@/lib/application-documents"
import { casaProntaMock } from "@/lib/mock-data"
import type {
  ApplicationStatus,
  OwnerDashboardProperty,
  PropertyFormField,
  RentalApplication,
  RentalProperty,
} from "@/lib/types"

type PropertyRow = {
  id: string
  title: string
  slug: string
  status: RentalProperty["status"]
  application_mode: RentalProperty["applicationMode"]
  kind: RentalProperty["kind"]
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
  created_at?: string | null
  published_at?: string | null
}

type FormFieldRow = {
  id: string
  property_id: string
  label: string
  kind: PropertyFormField["kind"]
  required: boolean
  position: number
}

type PropertyImageRow = {
  id: string
  property_id: string
  storage_path: string
  alt_text: string | null
  position: number
}

type ApplicationRow = {
  id: string
  property_id: string
  applicant_full_name: string
  household_summary: string
  monthly_income: number
  employment_status: string
  has_guarantor: boolean
  status: ApplicationStatus
  submission_type: RentalApplication["submissionType"]
  answers: { documents_status?: RentalApplication["documentsStatus"] } | null
  message: string
  submitted_at: string
}

type SupabaseLikeClient = {
  from: (table: string) => any
  storage?: any
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const propertyImagesBucket = "property-images"

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

const propertySelect =
  "id,title,slug,status,application_mode,kind,typology,address_line,locality,municipality,district,postal_code,rent_monthly,deposit_months,available_from,bedrooms,bathrooms,area_sqm,description,public_notes,required_document_kinds,created_at,published_at"

const defaultPropertyImages = casaProntaMock.properties[0].imageUrls

function getPublicImageUrl(client: SupabaseLikeClient, storagePath: string) {
  return client.storage?.from(propertyImagesBucket).getPublicUrl(storagePath).data.publicUrl ?? ""
}

function mapImageUrls(client: SupabaseLikeClient, imageRows?: PropertyImageRow[] | null) {
  return (imageRows ?? [])
    .sort((a, b) => a.position - b.position)
    .map((image) => getPublicImageUrl(client, image.storage_path))
    .filter(Boolean)
}

function groupImageUrlsByProperty(client: SupabaseLikeClient, imageRows?: PropertyImageRow[] | null) {
  const grouped = new Map<string, string[]>()

  for (const image of imageRows ?? []) {
    const url = getPublicImageUrl(client, image.storage_path)
    if (!url) continue
    const current = grouped.get(image.property_id) ?? []
    current.push(url)
    grouped.set(image.property_id, current)
  }

  return grouped
}

function withPublicDefaults(property: RentalProperty): RentalProperty {
  return {
    ...property,
    kind: property.kind ?? "apartment",
    bedrooms: property.bedrooms ?? 2,
    bathrooms: property.bathrooms ?? 1,
    district: property.district ?? "Setúbal",
    description:
      property.description ??
      "Apartamento luminoso e bem localizado, pensado para quem procura uma casa prática, confortável e com acesso rápido a transportes, serviços e comércio local.",
    publicNotes:
      property.publicNotes ??
      "Os dados enviados ficam organizados para análise do proprietário. Documentos e informação sensível devem ser partilhados apenas quando fizer sentido no processo.",
    requiredDocumentKinds: property.requiredDocumentKinds ?? DEFAULT_REQUIRED_DOCUMENT_KINDS,
    imageUrls: property.imageUrls?.length ? property.imageUrls : defaultPropertyImages,
  }
}

function mapProperty(row: PropertyRow, formFields: PropertyFormField[], applicationCount: number, imageUrls: string[] = defaultPropertyImages): OwnerDashboardProperty {
  return withPublicDefaults({
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    applicationMode: row.application_mode,
    kind: row.kind,
    typology: row.typology,
    addressLine: row.address_line,
    locality: row.locality,
    municipality: row.municipality ?? row.locality,
    district: row.district,
    postalCode: row.postal_code,
    rentMonthly: row.rent_monthly,
    depositMonths: row.deposit_months,
    availableFrom: row.available_from ?? "",
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.area_sqm ?? 1,
    description: row.description,
    publicNotes: row.public_notes,
    requiredDocumentKinds: normalizeRequiredDocumentKinds(row.required_document_kinds),
    imageUrls,
    applicationCount,
    formFields,
    onboardingChecklist: casaProntaMock.properties[0].onboardingChecklist,
  }) as OwnerDashboardProperty
}

function mapOwnerProperty(row: PropertyRow, applicationCount: number, imageUrls: string[] = defaultPropertyImages): OwnerDashboardProperty {
  return {
    ...mapProperty(row, casaProntaMock.properties[0].formFields, applicationCount, imageUrls),
    createdAt: row.created_at ?? null,
    publishedAt: row.published_at ?? null,
  }
}

function mapFormField(row: FormFieldRow): PropertyFormField {
  return {
    id: row.id,
    label: row.label,
    kind: row.kind,
    required: row.required,
    position: row.position,
  }
}

function mapApplication(row: ApplicationRow): RentalApplication {
  return {
    id: row.id,
    propertyId: row.property_id,
    applicantName: row.applicant_full_name,
    household: row.household_summary,
    monthlyIncome: row.monthly_income,
    employmentStatus: row.employment_status,
    hasGuarantor: row.has_guarantor,
    status: row.status,
    submissionType: row.submission_type ?? "interest",
    documentsStatus: row.answers?.documents_status ?? "Completo",
    message: row.message,
    submittedAt: row.submitted_at,
  }
}

function mockPropertyBySlug(slug?: string) {
  const property = casaProntaMock.properties.find((item) => !slug || item.slug === slug)

  return property ? withPublicDefaults(property) : null
}

export async function getPublicPropertyBySlug(slug: string) {
  if (!supabase) {
    return { property: mockPropertyBySlug(slug), source: "mock" as const }
  }

  const { data: property, error } = await supabase
    .from("properties")
    .select(propertySelect)
    .eq("slug", slug)
    .eq("status", "published")
    .single<PropertyRow>()

  if (error || !property) {
    return { property: mockPropertyBySlug(slug), source: "mock" as const }
  }

  const [{ data: formFields }, { data: imageRows }, countResult] = await Promise.all([
    supabase
      .from("property_form_fields")
      .select("id,property_id,label,kind,required,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<FormFieldRow[]>(),
    supabase
      .from("property_images")
      .select("id,property_id,storage_path,alt_text,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<PropertyImageRow[]>(),
    supabase
      .from("rental_applications")
      .select("id", { count: "exact", head: true })
      .eq("property_id", property.id),
  ])

  return {
    property: mapProperty(
      property,
      formFields?.map(mapFormField) ?? casaProntaMock.properties[0].formFields,
      countResult.count ?? casaProntaMock.properties[0].applicationCount,
      mapImageUrls(supabase, imageRows)
    ),
    source: "supabase" as const,
  }
}

export async function getOwnerDashboardData(client: SupabaseLikeClient, organizationId: string) {
  const { data: propertiesData, error: propertiesError } = await client
    .from("properties")
    .select(propertySelect)
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })

  const properties = propertiesData as PropertyRow[] | null

  if (propertiesError) {
    return {
      applications: [] as RentalApplication[],
      error: propertiesError.message,
      properties: [] as OwnerDashboardProperty[],
      source: "supabase" as const,
    }
  }

  if (!properties?.length) {
    return {
      applications: [] as RentalApplication[],
      error: null,
      properties: [] as OwnerDashboardProperty[],
      source: "supabase" as const,
    }
  }

  const propertyIds = properties.map((property) => property.id)

  const [applicationsResult, imagesResult, counts] = await Promise.all([
    client
      .from("rental_applications")
      .select("id,property_id,applicant_full_name,household_summary,monthly_income,employment_status,has_guarantor,status,submission_type,answers,message,submitted_at")
      .in("property_id", propertyIds)
      .order("submitted_at", { ascending: false })
      .limit(8),
    client
      .from("property_images")
      .select("id,property_id,storage_path,alt_text,position")
      .in("property_id", propertyIds)
      .order("position", { ascending: true }),
    Promise.all(
      propertyIds.map(async (propertyId) => {
        const { count } = await client
          .from("rental_applications")
          .select("id", { count: "exact", head: true })
          .eq("property_id", propertyId)

        return [propertyId, count ?? 0] as const
      })
    ),
  ])

  const countByProperty = new Map(counts)
  const imageUrlsByProperty = groupImageUrlsByProperty(client, imagesResult.data as PropertyImageRow[] | null)

  return {
    applications: ((applicationsResult.data as ApplicationRow[] | null) ?? []).map(mapApplication),
    error: applicationsResult.error?.message ?? imagesResult.error?.message ?? null,
    properties: properties.map((property) => mapOwnerProperty(property, countByProperty.get(property.id) ?? 0, imageUrlsByProperty.get(property.id) ?? defaultPropertyImages)),
    source: "supabase" as const,
  }
}

export async function getDashboardData() {
  if (!supabase) {
    return {
      applications: casaProntaMock.applications,
      organization: casaProntaMock.organization,
      property: mockPropertyBySlug()!,
      source: "mock" as const,
    }
  }

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select(propertySelect)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1)
    .single<PropertyRow>()

  if (propertyError || !property) {
    return {
      applications: casaProntaMock.applications,
      organization: casaProntaMock.organization,
      property: mockPropertyBySlug()!,
      source: "mock" as const,
    }
  }

  const [{ data: formFields }, { data: imageRows }, applicationsResult, countResult] = await Promise.all([
    supabase
      .from("property_form_fields")
      .select("id,property_id,label,kind,required,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<FormFieldRow[]>(),
    supabase
      .from("property_images")
      .select("id,property_id,storage_path,alt_text,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<PropertyImageRow[]>(),
    supabase
      .from("rental_applications")
      .select("id,property_id,applicant_full_name,household_summary,monthly_income,employment_status,has_guarantor,status,submission_type,answers,message,submitted_at")
      .eq("property_id", property.id)
      .order("submitted_at", { ascending: false })
      .returns<ApplicationRow[]>(),
    supabase
      .from("rental_applications")
      .select("id", { count: "exact", head: true })
      .eq("property_id", property.id),
  ])

  const hasSupabaseApplications = Boolean(applicationsResult.data && applicationsResult.data.length > 0)
  const applications = hasSupabaseApplications
    ? applicationsResult.data!.map(mapApplication)
    : casaProntaMock.applications.filter((application) => application.propertyId === property.id)

  return {
    applications,
    organization: casaProntaMock.organization,
    property: mapProperty(
      property,
      formFields?.map(mapFormField) ?? casaProntaMock.properties[0].formFields,
      hasSupabaseApplications ? countResult.count ?? applications.length : applications.length,
      mapImageUrls(supabase, imageRows)
    ),
    source: hasSupabaseApplications ? "supabase" as const : "supabase-partial" as const,
  }
}
