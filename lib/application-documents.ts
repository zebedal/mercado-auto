export type ApplicationDocumentKind = "income_proof" | "irs" | "employment_contract" | "other"

export type ApplicationDocumentField = {
  kind: ApplicationDocumentKind
  label: string
  description: string
}

export const APPLICATION_DOCUMENT_FIELDS: ApplicationDocumentField[] = [
  {
    kind: "other",
    label: "Mapa de responsabilidades",
    description: "Documento emitido pelo Banco de Portugal.",
  },
  {
    kind: "income_proof",
    label: "Recibos de vencimento",
    description: "Um ou mais recibos recentes, se aplicável.",
  },
  {
    kind: "irs",
    label: "Declaração de IRS",
    description: "Última declaração de IRS ou nota de liquidação, se aplicável.",
  },
  {
    kind: "employment_contract",
    label: "Contrato de trabalho",
    description: "Ou outro comprovativo da situação profissional.",
  },
]

export const DEFAULT_REQUIRED_DOCUMENT_KINDS: ApplicationDocumentKind[] = ["other", "income_proof", "irs"]

export const applicationDocumentLabels = Object.fromEntries(
  APPLICATION_DOCUMENT_FIELDS.map((document) => [document.kind, document.label])
) as Record<ApplicationDocumentKind, string>

export function normalizeRequiredDocumentKinds(value: unknown): ApplicationDocumentKind[] {
  if (!Array.isArray(value)) return DEFAULT_REQUIRED_DOCUMENT_KINDS

  const allowedKinds = new Set(APPLICATION_DOCUMENT_FIELDS.map((document) => document.kind))
  const normalized = value.filter((kind): kind is ApplicationDocumentKind => typeof kind === "string" && allowedKinds.has(kind as ApplicationDocumentKind))

  return [...new Set(normalized)]
}
