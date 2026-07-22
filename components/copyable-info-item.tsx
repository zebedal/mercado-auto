"use client"

import { useState } from "react"
import { Check, Copy, Mail, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"

const icons = {
  email: Mail,
  phone: Phone,
}

type CopyableInfoItemProps = {
  kind: keyof typeof icons
  label: string
  value: string
}

export function CopyableInfoItem({ kind, label, value }: CopyableInfoItemProps) {
  const [copied, setCopied] = useState(false)
  const Icon = icons[kind]
  const canCopy = value !== "—"

  async function copyValue() {
    if (!canCopy) return

    await navigator.clipboard?.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icon className="size-4 text-primary" />
        {label}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="min-w-0 truncate font-semibold text-foreground">{value}</p>
        {canCopy ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={copyValue}
            aria-label={copied ? `${label} copiado` : `Copiar ${label.toLowerCase()}`}
            className="size-8 shrink-0 cursor-pointer rounded-full text-slate-500 hover:bg-slate-100 hover:text-foreground"
          >
            {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
