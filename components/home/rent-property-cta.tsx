"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { ArrowRight } from "lucide-react"

import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import { APP_ROUTES } from "@/lib/routes"

type RentPropertyCtaProps = {
  className?: string
}

export function RentPropertyCta({ className }: RentPropertyCtaProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const supabase = createBrowserSupabaseClient()

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setIsLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const href = useMemo(() => {
    if (user) {
      return APP_ROUTES.newProperty
    }

    return `${APP_ROUTES.register}?next=${encodeURIComponent(APP_ROUTES.newProperty)}`
  }, [user])

  return (
    <Link
      href={href}
      aria-disabled={isLoading}
      className={className}
    >
      {isLoading ? "A preparar…" : "Arrendar imóvel"} <ArrowRight className="size-4" />
    </Link>
  )
}
