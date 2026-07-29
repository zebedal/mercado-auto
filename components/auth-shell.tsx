"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react"
import type { Provider } from "@supabase/supabase-js"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { APP_ROUTES } from "@/lib/routes"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import { cn } from "@/lib/utils"

type AuthMode = "login" | "register"

type AuthFormValues = {
  fullName: string
  email: string
  password: string
}

type AuthShellProps = {
  mode: AuthMode
}

const modeCopy = {
  login: {
    eyebrow: "Bem-vindo de volta",
    title: "Entre na CasaPronta",
    description: "Aceda ao painel para gerir imóveis, interessados e candidaturas.",
    submit: "Entrar",
    switchText: "Ainda não tem conta?",
    switchCta: "Criar conta",
    switchHref: APP_ROUTES.register,
  },
  register: {
    eyebrow: "Começar agora",
    title: "Crie a sua conta",
    description: "Para senhorios e pequenas agências que querem organizar o arrendamento sem caos.",
    submit: "Criar conta",
    switchText: "Já tem conta?",
    switchCta: "Entrar",
    switchHref: APP_ROUTES.login,
  },
} as const

function getRedirectTo(next: string) {
  const origin = window.location.origin
  return `${origin}${APP_ROUTES.authCallback}?next=${encodeURIComponent(next)}`
}

function getFriendlyAuthError(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes("email rate limit") || normalized.includes("rate limit")) {
    return "Foram pedidos demasiados emails de confirmação em pouco tempo. Aguarde alguns minutos antes de tentar novamente."
  }

  if (normalized.includes("already registered") || normalized.includes("already exists")) {
    return "Este email já tem conta. Experimente entrar ou recuperar o acesso."
  }

  return message
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37z" />
    </svg>
  )
}

function FacebookLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.96.93-1.96 1.89v2.27h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
      <path fill="#fff" d="m16.67 15.56.53-3.49h-3.33V9.8c0-.96.47-1.89 1.96-1.89h1.51V4.95s-1.37-.24-2.68-.24c-2.74 0-4.53 1.67-4.53 4.7v2.66H7.08v3.49h3.05V24a12.2 12.2 0 0 0 3.74 0v-8.44h2.8z" />
    </svg>
  )
}

export function AuthShell({ mode }: AuthShellProps) {
  const copy = modeCopy[mode]
  const searchParams = useSearchParams()
  const next = searchParams.get("next") || APP_ROUTES.dashboard
  const urlError = searchParams.get("error")
  const [authError, setAuthError] = useState<string | null>(urlError)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [socialProvider, setSocialProvider] = useState<Provider | null>(null)
  const isAuthRequestPendingRef = useRef(false)
  const supabase = createBrowserSupabaseClient()

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({ mode: "onBlur" })

  async function onSubmit(values: AuthFormValues) {
    if (isAuthRequestPendingRef.current) return

    isAuthRequestPendingRef.current = true
    setAuthError(null)
    setSuccessMessage(null)

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      })

      if (error) {
        isAuthRequestPendingRef.current = false
        setAuthError(getFriendlyAuthError(error.message))
        return
      }

      window.location.href = next
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: getRedirectTo(next),
      },
    })

    if (error) {
      isAuthRequestPendingRef.current = false
      setAuthError(getFriendlyAuthError(error.message))
      return
    }

    if (data.session) {
      window.location.href = next
      return
    }

    const params = new URLSearchParams({
      email: values.email,
      next,
      sentAt: String(Date.now()),
    })

    window.location.href = `${APP_ROUTES.checkEmail}?${params.toString()}`
  }

  async function signInWithProvider(provider: Provider) {
    setAuthError(null)
    setSocialProvider(provider)

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: getRedirectTo(next),
      },
    })

    if (error) {
      setSocialProvider(null)
      setAuthError(error.message)
    }
  }

  return (
    <main className="relative grid min-h-screen overflow-hidden bg-app-bg px-4 py-6 text-foreground sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(47,111,94,0.026),transparent_32%),radial-gradient(circle_at_90%_20%,rgba(15,23,42,0.10),transparent_30%)]" />

      <section className="relative z-10 mx-auto flex w-full max-w-xl flex-col justify-between rounded-[2rem] border border-app-surface/70 bg-foreground p-7 text-app-inverse shadow-2xl shadow-app-shadow/14 lg:max-w-none">
        <Link href={APP_ROUTES.home} className="flex items-center gap-2.5" aria-label="CasaPronta, início">
          <span className="grid size-10 place-items-center rounded-full bg-app-surface text-foreground">
            <KeyRound className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
        </Link>

        <div className="py-16 lg:py-24">
          <p className="text-sm font-medium text-primary">{copy.eyebrow}</p>
          <h1 className="mt-4 max-w-lg text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl">
            Arrendamento organizado desde o primeiro contacto.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-app-inverse/68">
            Login por email/password, Google ou Facebook acaba sempre no mesmo utilizador Supabase, com um UUID único para ligarmos aos seus dados.
          </p>
        </div>

        <div className="grid gap-3 text-sm text-app-inverse/62 sm:grid-cols-3">
          <span className="rounded-2xl bg-app-surface/8 p-3">Imóveis</span>
          <span className="rounded-2xl bg-app-surface/8 p-3">Candidaturas</span>
          <span className="rounded-2xl bg-app-surface/8 p-3">Documentos</span>
        </div>
      </section>

      <section className="relative z-10 mx-auto flex w-full max-w-md items-center py-10 lg:py-0">
        <div className="w-full rounded-[2rem] border border-app-surface/70 bg-app-surface/86 p-5 shadow-2xl shadow-app-shadow/10 backdrop-blur-2xl sm:p-7">
          <div>
            <p className="text-sm font-medium text-primary">{copy.eyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{copy.title}</h2>
            <p className="mt-3 text-sm leading-6 text-app-text-muted">{copy.description}</p>
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(socialProvider)}
              onClick={() => signInWithProvider("google")}
              className="h-11 rounded-full bg-app-surface hover:cursor-pointer"
            >
              {socialProvider === "google" ? <Loader2 className="size-4 animate-spin" /> : <GoogleLogo />}
              Continuar com Google
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(socialProvider)}
              onClick={() => signInWithProvider("facebook")}
              className="h-11 rounded-full bg-app-surface hover:cursor-pointer"
            >
              {socialProvider === "facebook" ? <Loader2 className="size-4 animate-spin" /> : <FacebookLogo />}
              Continuar com Facebook
            </Button>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-app-text-faint">
            <Separator className="flex-1" />
            ou com email
            <Separator className="flex-1" />
          </div>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {mode === "register" && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-app-text-strong">Nome</span>
                <Input
                  autoComplete="name"
                  className="h-11 rounded-2xl bg-app-surface"
                  placeholder="O seu nome"
                  aria-invalid={Boolean(errors.fullName)}
                  {...register("fullName", {
                    required: "Indique o seu nome.",
                    minLength: { value: 3, message: "O nome deve ter pelo menos 3 caracteres." },
                  })}
                />
                {errors.fullName?.message && <p className="mt-1.5 text-xs font-medium text-state-danger-icon">{errors.fullName.message}</p>}
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-app-text-strong">Email</span>
              <Input
                autoComplete="email"
                className="h-11 rounded-2xl bg-app-surface"
                placeholder="nome@email.pt"
                type="email"
                aria-invalid={Boolean(errors.email)}
                {...register("email", {
                  required: "Indique o seu email.",
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Indique um email válido." },
                })}
              />
              {errors.email?.message && <p className="mt-1.5 text-xs font-medium text-state-danger-icon">{errors.email.message}</p>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-app-text-strong">Password</span>
              <div className="relative">
                <Input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="h-11 rounded-2xl bg-app-surface pr-11"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  aria-invalid={Boolean(errors.password)}
                  {...register("password", {
                    required: "Indique a password.",
                    minLength: { value: 6, message: "A password deve ter pelo menos 6 caracteres." },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-app-text-subtle hover:bg-app-surface-subtle"
                  aria-label={showPassword ? "Esconder password" : "Mostrar password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password?.message && <p className="mt-1.5 text-xs font-medium text-state-danger-icon">{errors.password.message}</p>}
            </label>

            {(authError || successMessage) && (
              <p
                className={cn(
                  "flex gap-2 rounded-2xl border px-3 py-2 text-sm",
                  authError ? "border-state-danger-border bg-state-danger-bg text-state-danger-fg" : "border-primary/20 bg-accent text-primary"
                )}
              >
                {authError && <AlertCircle className="mt-0.5 size-4 shrink-0" />}
                {authError || successMessage}
              </p>
            )}

            <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-full">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : copy.submit}
              {!isSubmitting && <ArrowRight className="size-4" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-app-text-muted">
            {copy.switchText} {" "}
            <Link href={copy.switchHref} className="font-medium text-primary hover:cursor-pointer hover:underline">
              {copy.switchCta}
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
