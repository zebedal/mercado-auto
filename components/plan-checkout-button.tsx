"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PlanCheckoutButtonProps = {
  className?: string
  children: string
  planId: "essential" | "professional"
}

export function PlanCheckoutButton({ children, className, planId }: PlanCheckoutButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function startCheckout() {
    setError(null)
    setIsLoading(true)

    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    })
    const result = await response.json().catch(() => null)

    setIsLoading(false)

    if (!response.ok || !result?.url) {
      setError(result?.details ? `${result.error} ${result.details}` : result?.error ?? "Não foi possível iniciar o pagamento.")
      return
    }

    window.location.href = result.url
  }

  return (
    <div className="grid gap-2">
      <Button type="button" disabled={isLoading} onClick={startCheckout} className={cn("cursor-pointer", className)}>
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
        {children}
      </Button>
      {error ? <p className="text-xs leading-5 text-state-danger-icon">{error}</p> : null}
    </div>
  )
}
