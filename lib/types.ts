import type { ApplicationDocumentKind } from "@/lib/application-documents"

export type ApplicationStatus =
  | "new"
  | "reviewing"
  | "visit_requested"
  | "visit_scheduled"
  | "visited"
  | "invited_to_apply"
  | "application_submitted"
  | "shortlisted"
  | "rejected"
  | "accepted"
  | "withdrawn"

export type PropertyStatus = "draft" | "published" | "paused" | "archived"

export type PropertyKind = "apartment" | "house" | "room" | "studio"

export type ApplicationMode = "interest_first" | "full_application" | "both"

export type BillingSummary = {
  currentPeriodEnd: string | null
  hasStripeCustomer: boolean
  planId: string
  planName: string
  status: string
}

export type SubmissionType = "interest" | "full_application"

export type PropertyFieldKind =
  | "short_text"
  | "long_text"
  | "number"
  | "currency"
  | "date"
  | "single_select"
  | "multi_select"
  | "boolean"
  | "file"

export type PropertyFormField = {
  id: string
  label: string
  kind: PropertyFieldKind
  required: boolean
  position: number
}

export type RentalApplication = {
  id: string
  propertyId: string
  applicantName: string
  household: string
  monthlyIncome: number
  employmentStatus: string
  hasGuarantor: boolean
  status: ApplicationStatus
  submissionType: SubmissionType
  documentsStatus: "Completo" | "Falta IRS" | "Falta comprovativo" | "Sem documentos"
  message: string
  submittedAt: string
}

export type PropertyImage = {
  id: string
  propertyId?: string
  storagePath: string
  url: string
  altText?: string | null
  position: number
}

export type RentalProperty = {
  id: string
  title: string
  slug: string
  status: PropertyStatus
  applicationMode: ApplicationMode
  kind?: PropertyKind
  typology: string
  locality: string
  municipality: string
  district?: string | null
  addressLine?: string | null
  postalCode?: string | null
  rentMonthly: number
  depositMonths: number
  availableFrom: string
  bedrooms?: number | null
  bathrooms?: number | null
  areaSqm: number
  description?: string | null
  publicNotes?: string | null
  requiredDocumentKinds: ApplicationDocumentKind[]
  imageUrls: string[]
  applicationCount: number
  formFields: PropertyFormField[]
  onboardingChecklist: string[]
}

export type OwnerDashboardProperty = RentalProperty & {
  createdAt?: string | null
  publishedAt?: string | null
}
