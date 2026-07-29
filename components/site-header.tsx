"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { motion } from "framer-motion"
import { ChevronDown, CreditCard, Gauge, KeyRound, LogOut, UserRound } from "lucide-react"

import { PlanBillingDialog } from "@/components/plan-billing-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import { APP_ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

const smoothEase = [0.22, 1, 0.36, 1] as const
const authLoadingFallbackMs = 1200

type SiteHeaderProps = {
  className?: string
}

function getDisplayName(user: User) {
  return (
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Conta"
  )
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "CP"
}

function getAvatarUrl(user: User) {
  return user.user_metadata?.avatar_url || user.user_metadata?.picture || undefined
}

export function AccountActions({ showDashboardLink = true }: { showDashboardLink?: boolean }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [isBillingDialogOpen, setIsBillingDialogOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let isMounted = true
    let unsubscribe: (() => void) | undefined

    const fallbackTimer = window.setTimeout(() => {
      if (!isMounted) return
      setIsLoading(false)
    }, authLoadingFallbackMs)

    try {
      const supabase = createBrowserSupabaseClient()

      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (!isMounted) return
          setUser(data.user)
        })
        .catch(() => {
          if (!isMounted) return
          setUser(null)
        })
        .finally(() => {
          if (!isMounted) return
          window.clearTimeout(fallbackTimer)
          setIsLoading(false)
        })

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isMounted) return
        window.clearTimeout(fallbackTimer)
        setUser(session?.user ?? null)
        setIsLoading(false)
        setIsOpen(false)
      })

      unsubscribe = () => listener.subscription.unsubscribe()
    } catch {
      window.clearTimeout(fallbackTimer)
      setUser(null)
      setIsLoading(false)
    }

    return () => {
      isMounted = false
      window.clearTimeout(fallbackTimer)
      unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick)
    document.addEventListener("keydown", closeOnEscape)

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center gap-2" aria-label="A carregar conta">
        <div className="hidden h-9 w-24 animate-pulse rounded-full bg-app-border/70 sm:block" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-app-border/80" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href={APP_ROUTES.login}
          className="hidden h-9 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium text-app-text-muted transition-colors hover:text-app-ink sm:inline-flex"
        >
          Entrar
        </Link>
        <Link
          href={APP_ROUTES.register}
          className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          Criar conta
        </Link>
      </div>
    )
  }

  const displayName = getDisplayName(user)
  const avatarUrl = getAvatarUrl(user)

  return (
    <div ref={menuRef} className="relative flex items-center gap-2">
      {showDashboardLink ? (
        <Link
          href={APP_ROUTES.dashboard}
          className="hidden h-9 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:inline-flex"
        >
          <Gauge className="size-4" />
          Área de cliente
        </Link>
      ) : null}

      <Button
        type="button"
        variant="outline"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="h-10 rounded-full border-app-border bg-app-surface py-1 pl-1 pr-2 text-app-ink shadow-sm hover:bg-app-surface-muted"
      >
        <Avatar className="size-8 border border-app-surface shadow-sm">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {getInitials(displayName)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm font-medium text-app-text-strong md:inline">
          {displayName}
        </span>
        <ChevronDown className={cn("size-4 text-app-text-subtle transition-transform", isOpen && "rotate-180")} />
      </Button>

      <PlanBillingDialog open={isBillingDialogOpen} onOpenChange={setIsBillingDialogOpen} />

      {isOpen ? (
        <motion.div
          role="menu"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18, ease: smoothEase }}
          className="absolute right-0 top-12 z-[120] w-72 overflow-hidden rounded-3xl border border-app-border bg-app-surface p-2 shadow-2xl shadow-app-shadow/12"
        >
          <div className="rounded-2xl bg-app-surface-muted p-3">
            <p className="text-sm font-semibold text-foreground">{displayName}</p>
            {user.email ? <p className="mt-1 truncate text-xs text-app-text-subtle">{user.email}</p> : null}
          </div>

          <div className="mt-2 grid gap-1">
            <Link
              role="menuitem"
              href={APP_ROUTES.dashboard}
              onClick={() => setIsOpen(false)}
              className="flex h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 text-sm font-medium text-app-text-strong transition-colors hover:bg-app-surface-muted hover:text-app-ink sm:hidden"
            >
              <Gauge className="size-4 text-primary" />
              Área de cliente
            </Link>

            <Link
              role="menuitem"
              href={APP_ROUTES.dashboard}
              onClick={() => setIsOpen(false)}
              className="flex h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 text-sm font-medium text-app-text-strong transition-colors hover:bg-app-surface-muted hover:text-app-ink"
            >
              <UserRound className="size-4 text-primary" />
              Dashboard
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false)
                setIsBillingDialogOpen(true)
              }}
              className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-left text-sm font-medium text-app-text-strong transition-colors hover:bg-app-surface-muted hover:text-app-ink"
            >
              <CreditCard className="size-4 text-primary" />
              Plano e faturação
            </button>

            <form action="/auth/logout" method="post">
              <button
                type="submit"
                role="menuitem"
                className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-left text-sm font-medium text-app-text-strong transition-colors hover:bg-state-danger-bg hover:text-state-danger-icon"
              >
                <LogOut className="size-4" />
                Terminar sessão
              </button>
            </form>
          </div>
        </motion.div>
      ) : null}
    </div>
  )
}

export function SiteHeader({ className }: SiteHeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: smoothEase }}
      className={cn(
        "relative z-[100] mx-auto flex h-16 max-w-[1280px] items-center justify-between rounded-full border border-app-border/80 bg-app-surface/92 px-3 shadow-sm shadow-app-shadow/5 backdrop-blur-2xl sm:px-5",
        className
      )}
    >
      <Link href={APP_ROUTES.home} className="flex items-center gap-2.5" aria-label="CasaPronta, início">
        <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
          <KeyRound className="size-5" />
        </span>
        <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
      </Link>

      <nav className="hidden items-center gap-7 text-sm text-app-text-muted md:flex">
        <Link href={`${APP_ROUTES.home}#como-funciona`} className="cursor-pointer transition-colors hover:text-app-ink">Como funciona</Link>
        <Link href={`${APP_ROUTES.home}#produto`} className="cursor-pointer transition-colors hover:text-app-ink">Produto</Link>
        <Link href={`${APP_ROUTES.home}#seguranca`} className="cursor-pointer transition-colors hover:text-app-ink">Segurança</Link>
        <Link href={APP_ROUTES.plans} className="cursor-pointer transition-colors hover:text-app-ink">Planos</Link>
      </nav>

      <AccountActions />
    </motion.header>
  )
}
