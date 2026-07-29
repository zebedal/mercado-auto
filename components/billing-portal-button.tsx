"use client"

import { useState } from "react"
import { CreditCard, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type BillingPortalButtonProps = {
  children?: string
  className?: string
  variant?: "default" | "outline"
}

export function BillingPortalButton({ children = "Gerir ou cancelar plano", className, variant = "outline" }: BillingPortalButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function openPortal() {
    setError(null)
    setIsLoading(true)

    const response = await fetch("/api/stripe/portal", { method: "POST" })
    const result = await response.json().catch(() => null)

    setIsLoading(false)

    if (!response.ok || !result?.url) {
      setError(result?.details ? `${result.error} ${result.details}` : result?.error ?? "Não foi possível abrir a gestão do plano.")
      return
    }

    window.location.href = result.url
  }

  return (
    <div className="grid gap-2">
      <Button type="button" variant={variant} disabled={isLoading} onClick={openPortal} className={cn("cursor-pointer rounded-full", className)}>
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
        {children}
      </Button>
      {error ? <p className="text-xs leading-5 text-state-danger-icon">{error}</p> : null}
    </div>
  )
}
