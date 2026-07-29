"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, MailCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { APP_ROUTES } from "@/lib/routes"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"

type CheckEmailShellProps = {
  email: string
  initialCooldownSeconds?: number
  next: string
}

function getRedirectTo(next: string) {
  return `${window.location.origin}${APP_ROUTES.authCallback}?next=${encodeURIComponent(next)}`
}

export function CheckEmailShell({ email, initialCooldownSeconds = 0, next }: CheckEmailShellProps) {
  const [isResending, setIsResending] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(initialCooldownSeconds)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (cooldownSeconds <= 0) return

    const timeout = window.setTimeout(() => {
      setCooldownSeconds((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearTimeout(timeout)
  }, [cooldownSeconds])

  async function resendEmail() {
    if (!email) return

    setIsResending(true)
    setMessage(null)
    setError(null)

    const supabase = createBrowserSupabaseClient()
    const { error: resendError } = await supabase.auth.resend({
      email,
      type: "signup",
      options: {
        emailRedirectTo: getRedirectTo(next),
      },
    })

    setIsResending(false)

    if (resendError) {
      const normalized = resendError.message.toLowerCase()
      setError(
        normalized.includes("rate limit")
          ? "Foram pedidos demasiados emails de confirmação em pouco tempo. Aguarde alguns minutos antes de tentar novamente."
          : resendError.message
      )
      setCooldownSeconds(60)
      return
    }

    setCooldownSeconds(60)
    setMessage("Enviámos um novo email de confirmação.")
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-app-bg px-4 py-8 text-foreground sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(47,111,94,0.022),transparent_32%),radial-gradient(circle_at_84%_20%,rgba(15,23,42,0.10),transparent_30%)]" />

      <section className="relative z-10 w-full max-w-xl overflow-hidden rounded-[2.25rem] border border-app-surface/80 bg-app-surface p-6 shadow-2xl shadow-app-shadow/10 sm:p-8">
        <Link href={APP_ROUTES.home} className="mb-8 inline-flex items-center gap-2.5" aria-label="CasaPronta, início">
          <span className="grid size-10 place-items-center rounded-2xl bg-foreground text-app-inverse">
            <KeyRound className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
        </Link>

        <span className="grid size-14 place-items-center rounded-3xl bg-state-success-bg text-state-success-icon">
          <MailCheck className="size-7" />
        </span>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Confirme o seu email.</h1>
        <p className="mt-4 text-base leading-7 text-app-text-muted">
          Enviámos um link de confirmação para {email ? <span className="font-semibold text-foreground">{email}</span> : "o email indicado"}. Abra esse email para ativar a sua área de cliente.
        </p>

        <div className="mt-6 rounded-3xl border border-app-border bg-app-surface-muted p-4">
          <div className="flex gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-state-success-icon" />
            <div>
              <p className="text-sm font-semibold text-foreground">Depois da confirmação</p>
              <p className="mt-1 text-sm leading-6 text-app-text-muted">
                O link abre a CasaPronta e leva-o para a página certa automaticamente.
              </p>
            </div>
          </div>
        </div>

        {message ? <p className="mt-4 rounded-2xl border border-state-success-border bg-state-success-bg px-4 py-3 text-sm text-state-success-fg">{message}</p> : null}
        {error ? <p className="mt-4 rounded-2xl border border-state-danger-border bg-state-danger-bg px-4 py-3 text-sm text-state-danger-fg">{error}</p> : null}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={resendEmail}
            disabled={!email || isResending || cooldownSeconds > 0}
            className="h-11 cursor-pointer rounded-full bg-foreground px-5 text-app-inverse hover:bg-foreground/90"
          >
            {isResending ? <Loader2 className="size-4 animate-spin" /> : null}
            {cooldownSeconds > 0 ? `Reenviar em ${cooldownSeconds}s` : "Reenviar email"}
          </Button>
          <Link
            href={APP_ROUTES.login}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-app-border bg-app-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-app-surface-muted"
          >
            <ArrowLeft className="size-4" />
            Voltar ao login
          </Link>
        </div>
      </section>
    </main>
  )
}
