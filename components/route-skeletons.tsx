import Link from "next/link"
import { ArrowLeft, Building2, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { APP_ROUTES } from "@/lib/routes"

function BrandHeader({ variant = "light" }: { variant?: "light" | "dark" }) {
  const isDark = variant === "dark"

  return (
    <header
      className={
        isDark
          ? "relative z-10 border-b border-app-surface/10 bg-app-surface/5 backdrop-blur-xl"
          : "relative z-10 mx-auto flex h-16 max-w-[1280px] items-center justify-between rounded-full border border-app-surface/70 bg-app-surface/75 px-3 shadow-sm shadow-app-shadow/5 backdrop-blur-2xl sm:px-5"
      }
    >
      <div className={isDark ? "mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8" : "flex w-full items-center justify-between"}>
        <Link href={APP_ROUTES.home} className="flex items-center gap-2.5" aria-label="CasaPronta, início">
          <span className={isDark ? "grid size-9 place-items-center rounded-lg bg-app-surface text-foreground" : "grid size-9 place-items-center rounded-full bg-foreground text-app-inverse"}>
            <KeyRound className="size-5" />
          </span>
          <span className={isDark ? "text-lg font-semibold tracking-tight text-app-inverse" : "text-lg font-semibold tracking-tight text-foreground"}>CasaPronta</span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <Skeleton className={isDark ? "h-4 w-24 bg-app-surface/16" : "h-4 w-24 bg-app-border"} />
          <Skeleton className={isDark ? "h-4 w-20 bg-app-surface/16" : "h-4 w-20 bg-app-border"} />
          <Skeleton className={isDark ? "h-4 w-24 bg-app-surface/16" : "h-4 w-24 bg-app-border"} />
        </div>

        <Skeleton className={isDark ? "h-9 w-28 rounded-full bg-app-surface/18" : "h-9 w-24 rounded-full bg-app-border"} />
      </div>
    </header>
  )
}

export function HomePageSkeleton() {
  return (
    <main className="min-h-screen overflow-hidden bg-app-bg text-foreground">
      <section className="relative px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(47,111,94,0.022),transparent_32%),radial-gradient(circle_at_84%_18%,rgba(15,23,42,0.08),transparent_28%)]" />
        <BrandHeader />

        <div className="relative z-10 mx-auto grid max-w-[1280px] gap-12 pb-10 pt-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:pb-20 lg:pt-22">
          <div>
            <Skeleton className="mb-5 h-8 w-64 rounded-full bg-app-surface/80" />
            <Skeleton className="h-16 w-[min(720px,82vw)] rounded-3xl bg-app-border/80 sm:h-20" />
            <Skeleton className="mt-3 h-16 w-[min(620px,76vw)] rounded-3xl bg-app-border/65 sm:h-20" />
            <div className="mt-7 space-y-3">
              <Skeleton className="h-4 w-[min(620px,78vw)]" />
              <Skeleton className="h-4 w-[min(540px,68vw)]" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 w-40 rounded-full bg-primary/12" />
              <Skeleton className="h-12 w-36 rounded-full bg-app-surface" />
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-3 gap-3">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-24 rounded-3xl bg-app-surface/80" />
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2.25rem] border border-app-surface/80 bg-app-surface/86 p-4 shadow-2xl shadow-app-shadow/10 backdrop-blur-2xl sm:p-6">
            <Skeleton className="h-[320px] rounded-[1.75rem] bg-accent sm:h-[420px]" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-40 rounded-3xl" />
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export function DashboardSkeleton() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-app-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href={APP_ROUTES.home} className="flex items-center gap-2.5" aria-label="CasaPronta, início">
            <span className="grid size-9 place-items-center rounded-lg bg-foreground text-app-inverse"><KeyRound className="size-5" /></span>
            <span className="text-lg font-semibold tracking-tight">CasaPronta</span>
          </Link>
          <div className="hidden items-center gap-2 rounded-full bg-app-surface-subtle p-1 md:flex">
            <Skeleton className="h-8 w-24 rounded-full bg-app-surface" />
            <Skeleton className="h-8 w-28 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="hidden h-9 w-20 rounded-full sm:block" />
            <Skeleton className="h-9 w-32 rounded-full bg-foreground/15" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <Skeleton className="mb-4 h-7 w-64 rounded-full" />
            <Skeleton className="h-12 max-w-3xl rounded-2xl sm:h-14" />
            <Skeleton className="mt-3 h-12 max-w-2xl rounded-2xl" />
          </div>
          <div className="rounded-lg border border-app-border bg-app-surface p-3 shadow-sm">
            <Skeleton className="h-11 rounded-md" />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="space-y-4">
            <div className="rounded-lg border border-app-border bg-app-surface p-5 shadow-sm">
              <div className="flex justify-between gap-4">
                <div className="space-y-3">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-44" />
                  <Skeleton className="h-4 w-52" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full bg-primary/10" />
              </div>
              <div className="mt-5 grid gap-3">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            </div>
            <div className="rounded-lg border border-app-border bg-app-surface p-5 shadow-sm">
              <div className="flex items-center gap-2"><LockKeyhole className="size-4 text-primary" /><Skeleton className="h-5 w-40" /></div>
              <Skeleton className="mt-4 h-16 rounded-xl" />
            </div>
          </aside>

          <section className="space-y-6">
            <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
              <div className="rounded-xl border border-app-border bg-app-surface p-5 shadow-sm">
                <Skeleton className="h-7 w-24 rounded-full" />
                <Skeleton className="mt-4 h-8 w-56" />
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  {[0, 1, 2].map((item) => <Skeleton key={item} className="h-28 rounded-lg" />)}
                </div>
              </div>
              <div className="rounded-xl border border-app-border bg-app-surface p-5 shadow-sm">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="mt-5 h-36 rounded-lg" />
              </div>
            </div>
            <div className="rounded-xl border border-app-border bg-app-surface p-5 shadow-sm">
              <Skeleton className="h-8 w-52" />
              <div className="mt-5 space-y-3">
                {[0, 1, 2].map((item) => <Skeleton key={item} className="h-20 rounded-lg" />)}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}


export function NewPropertySkeleton() {
  return (
    <main className="min-h-screen bg-app-bg text-foreground">
      <section className="border-b border-app-border bg-app-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1280px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href={APP_ROUTES.dashboard} className="inline-flex items-center gap-2 text-sm font-medium text-app-text-muted">
            <ArrowLeft className="size-4" />
            Voltar ao dashboard
          </Link>
          <Skeleton className="h-7 w-36 rounded-full" />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:px-8 lg:py-10">
        <div className="rounded-[2.25rem] border border-app-border bg-app-surface p-5 shadow-xl shadow-app-shadow/6 sm:p-7">
          <Skeleton className="h-7 w-32 rounded-full bg-primary/8" />
          <Skeleton className="mt-4 h-11 w-60 rounded-2xl" />
          <Skeleton className="mt-3 h-12 max-w-xl rounded-2xl" />
          <div className="mt-8 grid gap-6">
            {[0, 1, 2].map((section) => (
              <section key={section}>
                <Skeleton className="h-7 w-48 rounded-xl" />
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-16 rounded-2xl" />)}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2.25rem] border border-app-surface/80 bg-app-surface p-3 shadow-2xl shadow-app-shadow/8">
            <div className="rounded-[1.8rem] bg-foreground p-5 text-app-inverse">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Building2 className="size-5" />
              </span>
              <Skeleton className="mt-6 h-9 w-56 rounded-2xl bg-app-surface/16" />
              <Skeleton className="mt-4 h-48 rounded-3xl bg-app-surface/10" />
            </div>
            <div className="grid gap-3 p-3">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 rounded-2xl" />)}
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}

export function PropertyPageSkeleton() {
  return (
    <main className="min-h-screen overflow-hidden bg-app-bg text-foreground">
      <section className="relative min-h-screen px-4 pb-10 pt-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(47,111,94,0.026),transparent_34%),radial-gradient(circle_at_78%_12%,rgba(15,23,42,0.12),transparent_28%)]" />
        <BrandHeader />

        <div className="relative z-10 mx-auto grid max-w-[1280px] gap-8 pt-10 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-start lg:pt-14">
          <div>
            <div className="mb-5 flex flex-wrap gap-2">
              <Skeleton className="h-7 w-40 rounded-full bg-app-surface/80" />
              <Skeleton className="h-7 w-28 rounded-full bg-app-surface/70" />
            </div>
            <Skeleton className="h-16 max-w-3xl rounded-2xl bg-app-border/70 sm:h-20 lg:h-24" />
            <Skeleton className="mt-4 h-10 max-w-2xl rounded-2xl bg-app-border/60" />
            <div className="mt-8 overflow-hidden rounded-[2rem] border border-app-surface/70 bg-app-surface p-2 shadow-2xl shadow-app-shadow/10">
              <div className="relative min-h-[430px] overflow-hidden rounded-[1.6rem] bg-app-border">
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-app-border via-app-surface-subtle to-app-surface-muted" />
                <div className="absolute bottom-5 left-5 right-5 grid gap-3 sm:grid-cols-3">
                  {[0, 1, 2].map((item) => <Skeleton key={item} className="h-28 rounded-2xl bg-app-surface/35" />)}
                </div>
              </div>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[0, 1, 2].map((item) => <Skeleton key={item} className="h-44 rounded-3xl bg-app-surface/80" />)}
            </div>
          </div>

          <aside className="lg:sticky lg:top-6">
            <div className="rounded-[2rem] border-app-surface/70 bg-app-surface/86 p-2 shadow-2xl shadow-app-shadow/12 backdrop-blur-2xl">
              <div className="rounded-[1.6rem] bg-foreground p-5 text-app-inverse">
                <Skeleton className="h-4 w-24 bg-app-surface/14" />
                <Skeleton className="mt-3 h-10 w-44 bg-app-surface/18" />
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Skeleton className="h-10 rounded-2xl bg-app-surface/10" />
                  <Skeleton className="h-10 rounded-2xl bg-app-surface/10" />
                </div>
              </div>
              <div className="p-5">
                <div className="mb-4 grid gap-2">
                  <Skeleton className="h-28 rounded-2xl bg-accent" />
                  <Skeleton className="h-28 rounded-2xl bg-app-surface" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-11 rounded-2xl bg-app-surface" />
                  <div className="grid gap-3 xl:grid-cols-2">
                    <Skeleton className="h-11 rounded-2xl bg-app-surface" />
                    <Skeleton className="h-11 rounded-2xl bg-app-surface" />
                  </div>
                  <Skeleton className="h-11 rounded-2xl bg-app-surface" />
                  <Skeleton className="h-24 rounded-2xl bg-app-surface" />
                  <Skeleton className="h-12 rounded-full bg-app-surface-subtle" />
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-3xl border border-app-border bg-app-surface/76 p-4 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck className="size-4 text-primary" /><Skeleton className="h-5 w-32" /></div>
              <div className="mt-3 space-y-2">
                {[0, 1, 2].map((item) => <Skeleton key={item} className="h-10 rounded-2xl" />)}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
