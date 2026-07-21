import { createClient } from "@supabase/supabase-js"

import { casaProntaMock } from "@/lib/mock-data"
import type {
  ApplicationStatus,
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
  municipality: string
  district: string | null
  postal_code: string | null
  rent_monthly: number
  deposit_months: number
  available_from: string
  bedrooms: number | null
  bathrooms: number | null
  area_sqm: number
  description: string | null
  public_notes: string | null
}

type FormFieldRow = {
  id: string
  property_id: string
  label: string
  kind: PropertyFormField["kind"]
  required: boolean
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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

const propertySelect =
  "id,title,slug,status,application_mode,kind,typology,address_line,locality,municipality,district,postal_code,rent_monthly,deposit_months,available_from,bedrooms,bathrooms,area_sqm,description,public_notes"

const defaultPropertyImages = casaProntaMock.properties[0].imageUrls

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
    imageUrls: property.imageUrls?.length ? property.imageUrls : defaultPropertyImages,
  }
}

function mapProperty(row: PropertyRow, formFields: PropertyFormField[], applicationCount: number): RentalProperty {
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
    municipality: row.municipality,
    district: row.district,
    postalCode: row.postal_code,
    rentMonthly: row.rent_monthly,
    depositMonths: row.deposit_months,
    availableFrom: row.available_from,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.area_sqm,
    description: row.description,
    publicNotes: row.public_notes,
    imageUrls: defaultPropertyImages,
    applicationCount,
    formFields,
    onboardingChecklist: casaProntaMock.properties[0].onboardingChecklist,
  })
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

  const [{ data: formFields }, countResult] = await Promise.all([
    supabase
      .from("property_form_fields")
      .select("id,property_id,label,kind,required,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<FormFieldRow[]>(),
    supabase
      .from("rental_applications")
      .select("id", { count: "exact", head: true })
      .eq("property_id", property.id),
  ])

  return {
    property: mapProperty(
      property,
      formFields?.map(mapFormField) ?? casaProntaMock.properties[0].formFields,
      countResult.count ?? casaProntaMock.properties[0].applicationCount
    ),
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

  const [{ data: formFields }, applicationsResult, countResult] = await Promise.all([
    supabase
      .from("property_form_fields")
      .select("id,property_id,label,kind,required,position")
      .eq("property_id", property.id)
      .order("position", { ascending: true })
      .returns<FormFieldRow[]>(),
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
      hasSupabaseApplications ? countResult.count ?? applications.length : applications.length
    ),
    source: hasSupabaseApplications ? "supabase" as const : "supabase-partial" as const,
  }
}
