"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CreditCard, Loader2 } from "lucide-react";

import { BillingPortalButton } from "@/components/billing-portal-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { APP_ROUTES } from "@/lib/routes";
import type { BillingSummary } from "@/lib/types";

type PlanBillingDialogProps = {
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

const billingStatusLabels: Record<string, string> = {
  active: "Ativo",
  canceled: "Cancelado",
  free: "Gratuito",
  incomplete: "Por concluir",
  past_due: "Pagamento pendente",
  trialing: "Período experimental"
};

function formatDate(value?: string | null) {
  if (!value) return "Por definir";

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function getRenewalCopy(billing: BillingSummary) {
  if (billing.currentPeriodEnd) {
    return billing.status === "canceled"
      ? `Acesso disponível até ${formatDate(billing.currentPeriodEnd)}.`
      : `Renova em ${formatDate(billing.currentPeriodEnd)}.`;
  }

  if (billing.status === "free") return "Pode publicar 1 imóvel gratuitamente.";

  return "A subscrição está ligada à sua conta.";
}

export function PlanBillingDialog({
  onOpenChange,
  open
}: PlanBillingDialogProps) {
  const [billing, setBilling] = useState<BillingSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open || billing) return;

    let ignore = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);
    setError(null);

    fetch("/api/billing/summary")
      .then(async (response) => {
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.billing) {
          throw new Error(
            result?.error ?? "Não foi possível carregar o plano."
          );
        }
        return result.billing as BillingSummary;
      })
      .then((nextBilling) => {
        if (!ignore) setBilling(nextBilling);
      })
      .catch((requestError: Error) => {
        if (!ignore) setError(requestError.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [billing, open]);

  const statusLabel = billing
    ? (billingStatusLabels[billing.status] ?? billing.status)
    : "A carregar";
  const canManagePlan = Boolean(
    billing?.hasStripeCustomer && billing.status !== "free"
  );
  const renewalCopy = useMemo(
    () =>
      billing ? getRenewalCopy(billing) : "A carregar informação do plano.",
    [billing]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg rounded-[2rem] p-0"
        showCloseButton={false}
      >
        <div className="p-6">
          <DialogHeader>
            <span className="mb-2 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
              <CreditCard className="size-5" />
            </span>
            <DialogTitle className="text-xl font-semibold tracking-tight">
              Plano e faturação
            </DialogTitle>
            <DialogDescription className="leading-6">
              Consulte o plano associado à sua conta e aceda ao portal seguro da
              Stripe para alterar dados de faturação ou cancelar.
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="mt-6 flex items-center gap-3 rounded-3xl border border-app-border bg-app-surface-muted p-4 text-sm text-app-text-muted">
              <Loader2 className="size-4 animate-spin text-primary" />A carregar
              informação do plano…
            </div>
          ) : error ? (
            <div className="mt-6 rounded-3xl border border-state-danger-border bg-state-danger-bg p-4 text-sm leading-6 text-state-danger-fg">
              {error}
            </div>
          ) : billing ? (
            <div className="mt-6 grid gap-3 rounded-3xl border border-app-border bg-app-surface-muted p-3">
              <div className="rounded-2xl bg-app-surface p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-app-text-faint">
                  Plano atual
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                  {billing.planName}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-app-surface p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-app-text-faint">
                    Estado
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {statusLabel}
                  </p>
                </div>
                <div className="rounded-2xl bg-app-surface p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-app-text-faint">
                    Renovação
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {renewalCopy}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="mx-0 mb-0 gap-2 rounded-b-[2rem] border-app-border bg-app-surface-muted/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full cursor-pointer rounded-full bg-app-surface px-5 sm:w-auto"
              />
            }
          >
            Fechar
          </DialogClose>

          {canManagePlan ? (
            <BillingPortalButton
              className="h-11 w-full cursor-pointer rounded-full bg-foreground px-5 text-app-inverse hover:bg-foreground/90 sm:w-auto"
              variant="default"
            >
              Gerir ou cancelar plano
            </BillingPortalButton>
          ) : (
            <Link
              href={APP_ROUTES.plans}
              className={buttonVariants({
                className:
                  "h-11 w-full cursor-pointer rounded-full bg-foreground px-5 text-app-inverse hover:bg-foreground/90 sm:w-auto"
              })}
            >
              Ver planos
              <ArrowRight className="size-4" />
            </Link>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
