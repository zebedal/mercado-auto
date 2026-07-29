"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Archive,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Filter,
  RotateCcw,
  DoorOpen,
  FileText,
  Home,
  Inbox,
  KeyRound,
  LandPlot,
  MapPin,
  Shapes,
  UsersRound,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  PlayCircle,
  Plus,
  Trash2
} from "lucide-react";

import { DashboardTour } from "@/components/dashboard-tour";
import { AccountActions } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { applicationModeLabels, statusLabels } from "@/lib/mock-data";
import { APP_ROUTES } from "@/lib/routes";
import type {
  ApplicationStatus,
  OwnerDashboardProperty,
  PropertyStatus,
  RentalApplication,
  SubmissionType
} from "@/lib/types";
import { cn } from "@/lib/utils";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    currency: "EUR",
    maximumFractionDigits: 0,
    style: "currency"
  }).format(value);
}

function formatDate(value?: string | null) {
  if (!value) return "Por definir";

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function formatApplicationDate(value: string) {
  const date = new Date(value);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));

  if (diffMinutes < 60) return "há " + (diffMinutes || 1) + " min";

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return "há " + diffHours + "h";

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7)
    return "há " + diffDays + " dia" + (diffDays === 1 ? "" : "s");

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short"
  }).format(date);
}

function formatApplicationFullDate(value: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "long",
    year: "numeric"
  }).format(new Date(value));
}

const statusMeta: Record<PropertyStatus, { label: string; className: string }> =
  {
    draft: {
      label: "Rascunho",
      className: "bg-state-warning-bg text-state-warning-fg border-state-warning-border"
    },
    published: {
      label: "Publicado",
      className: "bg-state-success-bg text-state-success-fg border-state-success-border"
    },
    paused: {
      label: "Pausado",
      className: "bg-app-surface-subtle text-app-text-strong border-app-border"
    },
    archived: {
      label: "Arquivado",
      className: "bg-state-warning-bg text-state-warning-fg border-state-warning-border"
    }
  };

const applicationStatusChipClass: Record<ApplicationStatus, string> = {
  new: "border-state-success-border bg-state-success-bg text-state-success-fg",
  reviewing: "border-app-border bg-app-surface text-app-text-strong",
  visit_requested: "border-state-success-border bg-state-success-bg text-state-success-fg",
  visit_scheduled: "border-app-border bg-app-surface text-app-text-strong",
  visited: "border-app-border bg-app-surface text-app-text-strong",
  invited_to_apply: "border-warm-accent-border bg-warm-accent-soft text-warm-accent-foreground",
  application_submitted: "border-app-border-strong bg-app-surface-muted text-app-ink",
  shortlisted: "border-warm-accent-border bg-warm-accent-soft text-warm-accent-foreground",
  rejected: "border-state-danger-border bg-state-danger-bg text-state-danger-fg",
  accepted: "border-state-success-border bg-state-success-bg text-state-success-fg",
  withdrawn: "border-app-border bg-app-surface text-app-text-subtle"
};

const applicationStatusShortLabels: Partial<Record<ApplicationStatus, string>> = {
  application_submitted: "Recebida",
  invited_to_apply: "A completar",
  visit_requested: "Novo",
  visit_scheduled: "Contactado",
  visited: "Contactado"
};

const dashboardFade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 }
};

const dashboardStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06
    }
  }
};

type DashboardToast = {
  title: string;
  description: string;
};

type ConfirmPropertyAction = {
  type: "archive" | "delete";
  property: OwnerDashboardProperty;
};

type DashboardShellProps = {
  applications: RentalApplication[];
  dataError: string | null;
  initialSelectedPropertyId?: string | null;
  initialToast?: "property-published" | null;
  properties: OwnerDashboardProperty[];
};

type SubmissionFilter = "all" | SubmissionType;
type ApplicationStatusFilter = "all" | ApplicationStatus;
type DocumentStatusFilter = "all" | RentalApplication["documentsStatus"];

export function DashboardShell({
  applications,
  dataError,
  initialSelectedPropertyId,
  initialToast,
  properties
}: DashboardShellProps) {
  const router = useRouter();
  const initialPropertyExists = Boolean(
    initialSelectedPropertyId &&
    properties.some((property) => property.id === initialSelectedPropertyId)
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState(
    initialPropertyExists
      ? initialSelectedPropertyId!
      : (properties[0]?.id ?? null)
  );
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<DashboardToast | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<ConfirmPropertyAction | null>(null);
  const [applicationSearch, setApplicationSearch] = useState("");
  const [submissionFilter, setSubmissionFilter] =
    useState<SubmissionFilter>("all");
  const [statusFilter, setStatusFilter] =
    useState<ApplicationStatusFilter>("all");
  const [documentFilter, setDocumentFilter] =
    useState<DocumentStatusFilter>("all");
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const [openOptionsFor, setOpenOptionsFor] = useState<string | null>(null);
  const optionsMenuRef = useRef<HTMLSpanElement | null>(null);

  const selectedProperty =
    properties.find((property) => property.id === selectedPropertyId) ??
    properties[0] ??
    null;
  const selectedApplications = useMemo(
    () =>
      selectedProperty
        ? applications.filter(
            (application) => application.propertyId === selectedProperty.id
          )
        : [],
    [applications, selectedProperty]
  );

  const applicationsPerPage = 8;

  const filteredApplications = useMemo(() => {
    const search = applicationSearch.trim().toLowerCase();

    return selectedApplications.filter((application) => {
      const matchesSearch =
        !search ||
        [
          application.applicantName,
          application.household,
          application.employmentStatus,
          application.message
        ].some((value) => value.toLowerCase().includes(search));

      const matchesSubmission =
        submissionFilter === "all" ||
        application.submissionType === submissionFilter;
      const matchesStatus =
        statusFilter === "all" || application.status === statusFilter;
      const matchesDocuments =
        documentFilter === "all" ||
        application.documentsStatus === documentFilter;

      return (
        matchesSearch && matchesSubmission && matchesStatus && matchesDocuments
      );
    });
  }, [
    applicationSearch,
    documentFilter,
    selectedApplications,
    statusFilter,
    submissionFilter
  ]);

  const totalApplicationPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / applicationsPerPage)
  );
  const paginatedApplications = filteredApplications.slice(
    (applicationsPage - 1) * applicationsPerPage,
    applicationsPage * applicationsPerPage
  );

  const publishedPropertiesCount = useMemo(
    () =>
      properties.filter((property) => property.status === "published").length,
    [properties]
  );

  useEffect(() => {
    setApplicationsPage(1);
  }, [
    applicationSearch,
    documentFilter,
    selectedPropertyId,
    statusFilter,
    submissionFilter
  ]);

  useEffect(() => {
    if (initialToast !== "property-published") return;

    setToast({
      title: "Imóvel publicado",
      description:
        "A página pública já está disponível para receber interessados."
    });
    window.history.replaceState(
      null,
      "",
      getDashboardHrefForProperty(selectedPropertyId)
    );
  }, [initialToast, selectedPropertyId]);

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!openOptionsFor) return;

    function closeOptionsOnOutsideInteraction(event: PointerEvent) {
      if (optionsMenuRef.current?.contains(event.target as Node)) return;
      setOpenOptionsFor(null);
    }

    function closeOptionsOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenOptionsFor(null);
      }
    }

    document.addEventListener("pointerdown", closeOptionsOnOutsideInteraction);
    document.addEventListener("keydown", closeOptionsOnEscape);

    return () => {
      document.removeEventListener(
        "pointerdown",
        closeOptionsOnOutsideInteraction
      );
      document.removeEventListener("keydown", closeOptionsOnEscape);
    };
  }, [openOptionsFor]);

  const hasActiveFilters =
    Boolean(applicationSearch.trim()) ||
    submissionFilter !== "all" ||
    statusFilter !== "all" ||
    documentFilter !== "all";
  const publicPath = selectedProperty
    ? APP_ROUTES.propertyApplication(selectedProperty.slug)
    : APP_ROUTES.newProperty;
  const publicLink = selectedProperty
    ? `casapronta.pt${publicPath}`
    : "casapronta.pt/imoveis/o-seu-imovel";

  function getDashboardHrefForProperty(propertyId?: string | null) {
    return propertyId
      ? `${APP_ROUTES.dashboard}?imovel=${encodeURIComponent(propertyId)}`
      : APP_ROUTES.dashboard;
  }

  function getApplicationDetailHref(
    applicationId: string,
    propertyId?: string | null
  ) {
    return `${APP_ROUTES.applicationDetail(applicationId)}${propertyId ? `?imovel=${encodeURIComponent(propertyId)}` : ""}`;
  }

  function selectProperty(propertyId: string) {
    setSelectedPropertyId(propertyId);
    window.history.replaceState(
      null,
      "",
      getDashboardHrefForProperty(propertyId)
    );
  }

  function clearApplicationFilters() {
    setApplicationSearch("");
    setSubmissionFilter("all");
    setStatusFilter("all");
    setDocumentFilter("all");
  }

  async function copyLink() {
    if (!selectedProperty) return;

    await navigator.clipboard?.writeText(
      `${window.location.origin}${publicPath}`
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function updatePropertyStatus(
    propertyId: string,
    status: "draft" | "published" | "paused",
    options?: { publishedDescription?: string }
  ) {
    setActionError(null);
    setToast(null);
    setBusyAction(`${propertyId}:${status}`);

    const response = await fetch(`/api/properties/${propertyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    const result = await response.json().catch(() => null);
    setBusyAction(null);

    if (!response.ok) {
      setActionError(
        result?.details
          ? `${result.error} Detalhe: ${result.details}`
          : (result?.error ?? "Não foi possível atualizar o imóvel.")
      );
      return;
    }

    setToast({
      title:
        status === "published"
          ? "Imóvel publicado"
          : status === "paused"
            ? "Imóvel pausado"
            : "Imóvel atualizado",
      description:
        status === "published"
          ? options?.publishedDescription ?? "A página já está disponível para receber interessados."
          : "A alteração foi guardada com sucesso."
    });
    router.refresh();
  }

  async function rejectApplication(
    applicationId: string,
    applicantName: string
  ) {
    if (!window.confirm(`Quer recusar a candidatura de ${applicantName}?`))
      return;

    setOpenOptionsFor(null);
    setActionError(null);
    setToast(null);
    setBusyAction(`${applicationId}:rejected`);

    const response = await fetch(`/api/rental-applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "rejected" })
    });

    const result = await response.json().catch(() => null);
    setBusyAction(null);

    if (!response.ok) {
      setActionError(
        result?.details
          ? `${result.error} Detalhe: ${result.details}`
          : (result?.error ?? "Não foi possível recusar o interessado.")
      );
      return;
    }

    setToast({
      title: "Interessado atualizado",
      description: `${applicantName} foi marcado como recusado.`
    });
    router.refresh();
  }

  async function archiveProperty(propertyId: string) {
    setActionError(null);
    setToast(null);
    setBusyAction(propertyId + ":archive");

    const response = await fetch("/api/properties/" + propertyId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "archived" })
    });
    const result = await response.json().catch(() => null);
    setBusyAction(null);
    setConfirmAction(null);

    if (!response.ok) {
      setActionError(
        result?.details
          ? result.error + " Detalhe: " + result.details
          : (result?.error ?? "Não foi possível arquivar o imóvel.")
      );
      return;
    }

    setToast({
      title: "Imóvel arquivado",
      description:
        "O imóvel deixou de estar ativo, mas pode continuar a consultá-lo no dashboard."
    });
    router.refresh();
  }

  async function deleteProperty(propertyId: string) {
    setActionError(null);
    setToast(null);
    setBusyAction(propertyId + ":delete");

    const response = await fetch("/api/properties/" + propertyId, {
      method: "DELETE"
    });
    const result = await response.json().catch(() => null);
    setBusyAction(null);
    setConfirmAction(null);

    if (!response.ok) {
      setActionError(
        result?.details
          ? result.error + " Detalhe: " + result.details
          : (result?.error ?? "Não foi possível apagar o imóvel.")
      );
      return;
    }

    setToast({
      title: "Imóvel apagado",
      description: "O imóvel e os dados associados foram removidos."
    });
    router.refresh();
  }

  return (
    <motion.main
      initial="hidden"
      animate="show"
      variants={dashboardStagger}
      className="min-h-screen bg-app-bg text-foreground"
    >
      {toast ? (
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="fixed left-1/2 top-5 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-3xl border border-state-success-border/70 bg-app-surface/94 p-4 text-sm shadow-2xl shadow-app-shadow/14 backdrop-blur-2xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-state-success-bg text-state-success-icon">
              <Check className="size-4" />
            </span>
            <div>
              <p className="font-semibold text-foreground">{toast.title}</p>
              <p className="mt-1 leading-5 text-app-text-muted">
                {toast.description}
              </p>
            </div>
          </div>
        </motion.div>
      ) : null}

      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <DialogContent
          className="max-w-md rounded-[2rem] p-0"
          showCloseButton={false}
        >
          <div className="p-6">
            <DialogHeader>
              <span
                className={cn(
                  "mb-2 grid size-11 place-items-center rounded-2xl",
                  confirmAction?.type === "delete"
                    ? "bg-state-danger-bg text-state-danger-icon"
                    : "bg-state-warning-bg text-state-warning-fg"
                )}
              >
                {confirmAction?.type === "delete" ? (
                  <Trash2 className="size-5" />
                ) : (
                  <Archive className="size-5" />
                )}
              </span>
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {confirmAction?.type === "delete"
                  ? "Apagar imóvel?"
                  : "Arquivar imóvel?"}
              </DialogTitle>
              <DialogDescription className="leading-6">
                {confirmAction?.type === "delete"
                  ? "Esta ação apaga definitivamente o imóvel, fotografias, interessados e documentos associados. Não será possível recuperar estes dados."
                  : "O imóvel deixa de estar ativo e deixa de receber candidatos, mas continua guardado no dashboard para consulta."}
              </DialogDescription>
            </DialogHeader>

            {confirmAction?.property ? (
              <div className="mt-5 rounded-2xl border border-app-border bg-app-surface-muted p-3">
                <p className="text-sm font-semibold text-app-ink">
                  {confirmAction.property.title}
                </p>
                <p className="mt-1 text-xs text-app-text-subtle">
                  {confirmAction.property.typology} ·{" "}
                  {confirmAction.property.locality}
                </p>
              </div>
            ) : null}
          </div>

          <DialogFooter className="rounded-b-[2rem] border-app-border bg-app-surface-muted/80 p-4">
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 cursor-pointer rounded-full bg-app-surface px-5"
                />
              }
            >
              Cancelar
            </DialogClose>
            <Button
              type="button"
              disabled={
                !confirmAction ||
                busyAction ===
                  confirmAction.property.id + ":" + confirmAction.type
              }
              onClick={() => {
                if (!confirmAction) return;
                if (confirmAction.type === "delete") {
                  void deleteProperty(confirmAction.property.id);
                  return;
                }
                void archiveProperty(confirmAction.property.id);
              }}
              className={cn(
                "h-11 cursor-pointer rounded-full px-5 text-app-inverse",
                confirmAction?.type === "delete"
                  ? "bg-state-danger-icon hover:bg-state-danger-fg"
                  : "bg-state-warning-fg hover:bg-state-warning-fg/90"
              )}
            >
              {confirmAction?.type === "delete"
                ? "Apagar definitivamente"
                : "Arquivar imóvel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <motion.header
        variants={dashboardFade}
        className="sticky top-0 z-40 border-b border-app-border bg-app-surface/82 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href={APP_ROUTES.home}
            className="flex items-center gap-2.5"
            aria-label="CasaPronta, início"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-foreground text-app-inverse">
              <KeyRound className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              CasaPronta
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-app-surface-subtle p-1 text-sm md:flex">
            <span className="inline-flex h-8 items-center gap-2 rounded-full bg-app-surface px-3 font-medium shadow-sm">
              <Home className="size-4 text-primary" />
              Imóveis
            </span>
            <span className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-app-text-muted">
              <Inbox className="size-4" />
              Interessados
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <DashboardTour className="border-app-border bg-app-surface" />
            <Link
              href={APP_ROUTES.newProperty}
              className={buttonVariants({
                className:
                  "h-9 cursor-pointer rounded-full bg-foreground px-4 text-app-inverse hover:bg-foreground/90"
              })}
            >
              <Plus className="size-4" />
              Arrendar imóvel
            </Link>
            <AccountActions showDashboardLink={false} />
          </div>
        </div>
      </motion.header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <motion.section
          variants={dashboardFade}
          className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="text-sm font-medium text-app-text-subtle">Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Os seus imóveis
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-app-text-muted">
              Acompanhe páginas públicas e interessados sem sair do mesmo
              painel.
            </p>
          </div>
        </motion.section>

        {dataError ? (
          <motion.div
            variants={dashboardFade}
            className="mb-6 rounded-3xl border border-state-warning-border bg-state-warning-bg p-4 text-sm text-state-warning-fg"
          >
            Não consegui carregar tudo da base de dados: {dataError}
          </motion.div>
        ) : null}

        {actionError ? (
          <motion.div
            variants={dashboardFade}
            className="mb-6 rounded-3xl border border-state-danger-border bg-state-danger-bg p-4 text-sm text-state-danger-fg"
          >
            {actionError}
          </motion.div>
        ) : null}

        {properties.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <motion.div
            variants={dashboardStagger}
            className="grid gap-6 lg:grid-cols-[390px_1fr]"
          >
            <section data-tour="property-sidebar" className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Imóveis
                  </h2>
                  <p className="text-sm text-app-text-subtle">
                    {publishedPropertiesCount} publicado
                    {publishedPropertiesCount === 1 ? "" : "s"}
                  </p>
                </div>
                <Link
                  href={APP_ROUTES.newProperty}
                  data-tour="add-property"
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-10 cursor-pointer rounded-full bg-app-surface"
                  })}
                >
                  <Plus className="size-4" />
                  Adicionar
                </Link>
              </div>

              <div className="space-y-3">
                {properties.map((property) => {
                  const status = statusMeta[property.status];
                  const isSelected = property.id === selectedProperty?.id;

                  return (
                    <motion.button
                      key={property.id}
                      type="button"
                      variants={dashboardFade}
                      animate={isSelected ? { scale: 1.006 } : { scale: 1 }}
                      whileHover={{ scale: isSelected ? 1.006 : 1.004 }}
                      whileTap={{ scale: 0.995 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      onClick={() => selectProperty(property.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "relative w-full cursor-pointer overflow-hidden rounded-[1.7rem] border bg-app-surface p-4 text-left shadow-sm transition-all hover:border-state-success-border hover:shadow-lg hover:shadow-state-success-fg/5",
                        isSelected
                          ? "border-state-success-border bg-state-success-bg/70 shadow-md shadow-state-success-fg/8 ring-4 ring-state-success-border/45"
                          : "border-app-border"
                      )}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="selected-property-card-indicator"
                          className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-state-success-icon"
                          transition={{ duration: 0.28, ease: "easeOut" }}
                        />
                      ) : null}

                      <div className="flex gap-4">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-app-surface-subtle">
                          <Image
                            src={property.imageUrls[0]}
                            alt="Imagem do imóvel"
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                          {isSelected ? (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.65, y: -4 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{ duration: 0.24, ease: "easeOut" }}
                              className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-state-success-icon text-app-inverse shadow-lg shadow-state-success-icon/25 ring-2 ring-app-surface"
                              aria-hidden="true"
                            >
                              <Check className="size-4" />
                            </motion.span>
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <Badge
                              variant="outline"
                              className={cn(
                                "rounded-full border",
                                status.className
                              )}
                            >
                              {status.label}
                            </Badge>
                            <span
                              className={cn(
                                "text-xs transition-colors",
                                isSelected
                                  ? "font-medium text-state-success-fg"
                                  : "text-app-text-faint"
                              )}
                            >
                              {isSelected
                                ? "Selecionado"
                                : formatDate(property.createdAt)}
                            </span>
                          </div>
                          <h3
                            className={cn(
                              "mt-2 line-clamp-2 font-semibold leading-tight transition-colors",
                              isSelected
                                ? "text-app-ink"
                                : "text-foreground"
                            )}
                          >
                            {property.title}
                          </h3>
                          <p className="mt-1 text-sm text-app-text-subtle">
                            {property.typology} · {property.locality}
                          </p>
                          <p className="mt-2 text-sm font-semibold text-foreground">
                            {formatCurrency(property.rentMonthly)}/mês
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {selectedProperty ? (
              <section className="space-y-5">
                <motion.div variants={dashboardFade}>
                  <Card className="overflow-hidden rounded-[2rem] border-app-border bg-app-surface shadow-sm">
                    <CardContent className="p-0">
                      <div className="relative min-h-[300px] overflow-hidden bg-app-surface-subtle">
                        <Image
                          src={selectedProperty.imageUrls[0]}
                          alt={selectedProperty.title}
                          fill
                          priority
                          sizes="(min-width: 1280px) 780px, 100vw"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-app-overlay/78 via-app-overlay/16 to-transparent" />
                        <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
                          <Badge className="rounded-full bg-app-surface/18 text-app-inverse backdrop-blur-md hover:bg-app-surface/18">
                            {
                              applicationModeLabels[
                                selectedProperty.applicationMode
                              ]
                            }
                          </Badge>
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full border bg-app-surface/90 backdrop-blur",
                              statusMeta[selectedProperty.status].className
                            )}
                          >
                            {statusMeta[selectedProperty.status].label}
                          </Badge>
                        </div>
                        <div className="absolute bottom-5 left-5 right-5 text-app-inverse">
                          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                            <div>
                              <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                                {selectedProperty.title}
                              </h2>
                              <p className="mt-2 text-sm text-app-inverse/78">
                                {selectedProperty.locality},{" "}
                                {selectedProperty.municipality}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {selectedProperty.status === "published" ? (
                                <Link
                                  href={publicPath}
                                  data-tour="public-page"
                                  className={buttonVariants({
                                    className:
                                      "h-10 cursor-pointer rounded-full bg-app-surface px-4 text-app-ink hover:bg-app-surface/92"
                                  })}
                                >
                                  Ver página pública
                                  <ArrowRight className="size-4" />
                                </Link>
                              ) : null}
                              <Link
                                href={APP_ROUTES.editProperty(
                                  selectedProperty.id
                                )}
                                data-tour="edit-property"
                                className={buttonVariants({
                                  variant: "outline",
                                  className:
                                    "h-10 cursor-pointer rounded-full border-app-surface/80 bg-app-surface px-4 text-app-ink shadow-sm hover:bg-app-surface/92 hover:text-app-ink"
                                })}
                              >
                                <Pencil className="size-4" />
                                Editar
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div data-tour="property-summary" className="grid gap-3 p-5 sm:grid-cols-4">
                        {[
                          {
                            label: "Renda",
                            value:
                              formatCurrency(selectedProperty.rentMonthly) +
                              "/mês",
                            icon: KeyRound
                          },
                          {
                            label: "Tipologia",
                            value: selectedProperty.typology,
                            icon: Shapes
                          },
                          {
                            label: "Área",
                            value: String(selectedProperty.areaSqm) + " m²",
                            icon: LandPlot
                          },
                          {
                            label: "Interessados",
                            value: String(selectedProperty.applicationCount),
                            icon: UsersRound
                          }
                        ].map((item) => {
                          const MetricIcon = item.icon;

                          return (
                            <div
                              key={item.label}
                              className="rounded-2xl border border-app-border bg-app-surface p-4 shadow-sm"
                            >
                              <MetricIcon className="mb-3 size-4 text-app-text-subtle" />
                              <p className="text-sm text-app-text-subtle">
                                {item.label}
                              </p>
                              <p className="mt-1 font-semibold tracking-tight text-app-ink">
                                {item.value}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid gap-3 border-t border-app-border/60 p-5 xl:grid-cols-[1fr_auto] xl:items-center">
                        <div data-tour="public-link" className="min-w-0 rounded-2xl border border-app-border bg-app-surface p-3 shadow-sm">
                          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-app-text-faint">
                            Link público
                          </p>
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="min-w-0 flex-1 truncate font-mono text-xs text-app-text-muted">
                              {publicLink}
                            </span>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={copyLink}
                              className="size-8 shrink-0 cursor-pointer bg-app-bg hover:bg-app-surface-muted"
                              aria-label="Copiar link público"
                            >
                              {copied ? (
                                <Check className="size-4" />
                              ) : (
                                <Copy className="size-4" />
                              )}
                            </Button>
                          </div>
                        </div>

                        <div data-tour="property-actions" className="flex flex-col gap-2 sm:flex-row xl:justify-end">
                          {selectedProperty.status !== "published" ? (
                            <Button
                              type="button"
                              variant="outline"
                              disabled={
                                busyAction ===
                                selectedProperty.id + ":published"
                              }
                              onClick={() =>
                                updatePropertyStatus(
                                  selectedProperty.id,
                                  "published",
                                  selectedProperty.status === "archived"
                                    ? { publishedDescription: "O imóvel voltou a estar disponível para receber interessados." }
                                    : undefined
                                )
                              }
                              className="h-11 cursor-pointer rounded-full bg-app-surface"
                            >
                              <PlayCircle className="size-4" />
                              {selectedProperty.status === "archived"
                                ? "Voltar a publicar"
                                : selectedProperty.status === "paused"
                                  ? "Reativar"
                                  : "Publicar"}
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="outline"
                            disabled={
                              selectedProperty.status === "archived" ||
                              busyAction === selectedProperty.id + ":archive"
                            }
                            onClick={() =>
                              setConfirmAction({
                                type: "archive",
                                property: selectedProperty
                              })
                            }
                            className="h-11 cursor-pointer rounded-full border-state-warning-border bg-app-surface px-5 text-state-warning-fg hover:bg-state-warning-bg hover:text-state-warning-fg"
                          >
                            <Archive className="size-4" />
                            Arquivar
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={
                              busyAction === selectedProperty.id + ":delete"
                            }
                            onClick={() =>
                              setConfirmAction({
                                type: "delete",
                                property: selectedProperty
                              })
                            }
                            className="h-11 cursor-pointer rounded-full border-state-danger-border bg-state-danger-bg px-5 text-state-danger-fg hover:bg-state-danger-bg hover:text-state-danger-fg"
                          >
                            <Trash2 className="size-4" />
                            Apagar
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.section
                  variants={dashboardFade}
                  data-tour="applications-section"
                  className="relative rounded-[2rem] border border-app-border bg-app-surface shadow-sm"
                >
                  <div className="relative border-b border-app-border p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-xl font-semibold tracking-tight">
                          Interessados recentes
                        </h2>
                        <p className="text-sm text-app-text-subtle">
                          Pedidos de visita e candidaturas recebidos neste
                          imóvel.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <DashboardTour />
                        <Badge
                          variant="outline"
                          className="w-fit rounded-full bg-app-surface-muted"
                        >
                          {filteredApplications.length} de{" "}
                          {selectedProperty.applicationCount}
                        </Badge>
                        <Button
                          type="button"
                          variant="outline"
                          data-tour="application-filters"
                          onClick={() =>
                            setIsFiltersOpen((current) => !current)
                          }
                          aria-expanded={isFiltersOpen}
                          className={cn(
                            "h-9 cursor-pointer rounded-full bg-app-surface px-3 text-app-text-strong hover:bg-app-surface-muted",
                            hasActiveFilters || isFiltersOpen
                              ? "border-app-border-strong bg-app-surface-muted text-app-ink hover:bg-app-surface-muted"
                              : ""
                          )}
                        >
                          <Filter className="size-4" />
                          Filtros
                          {hasActiveFilters ? (
                            <span className="ml-0.5 grid size-5 place-items-center rounded-full bg-app-ink text-[11px] font-semibold text-app-inverse">
                              !
                            </span>
                          ) : null}
                        </Button>
                      </div>
                    </div>

                    {isFiltersOpen ? (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="absolute right-5 top-[calc(100%-0.75rem)] z-30 w-[min(42rem,calc(100vw-2rem))] overflow-visible rounded-3xl border border-app-border bg-app-surface p-3 shadow-2xl shadow-app-shadow/12"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <Input
                            value={applicationSearch}
                            onChange={(event) =>
                              setApplicationSearch(event.target.value)
                            }
                            placeholder="Pesquisar por nome, mensagem ou situação"
                            className="h-10 w-full min-w-0 rounded-full bg-app-surface px-4 sm:col-span-3"
                          />
                          <FilterSelect
                            label="Tipo"
                            value={submissionFilter}
                            onChange={(value) =>
                              setSubmissionFilter(value as SubmissionFilter)
                            }
                            options={[
                              ["all", "Todos os tipos"],
                              ["interest", "Pedido de visita"],
                              ["full_application", "Candidatura"]
                            ]}
                          />
                          <FilterSelect
                            label="Estado"
                            value={statusFilter}
                            onChange={(value) =>
                              setStatusFilter(value as ApplicationStatusFilter)
                            }
                            options={[
                              ["all", "Todos os estados"],
                              ["new", "Novo"],
                              ["visit_requested", "Pedido de visita"],
                              ["invited_to_apply", "Informação pedida"],
                              ["application_submitted", "Candidatura recebida"],

                              ["accepted", "Selecionado"],
                              ["rejected", "Recusado"]
                            ]}
                          />
                          <FilterSelect
                            label="Documentos"
                            value={documentFilter}
                            onChange={(value) =>
                              setDocumentFilter(value as DocumentStatusFilter)
                            }
                            options={[
                              ["all", "Documentos"],
                              ["Completo", "Completo"],
                              ["Falta IRS", "Falta IRS"],
                              ["Falta comprovativo", "Falta comprovativo"],
                              ["Sem documentos", "Sem documentos"]
                            ]}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={clearApplicationFilters}
                            disabled={!hasActiveFilters}
                            className="h-10 w-full cursor-pointer rounded-full px-3 text-app-text-subtle hover:bg-app-surface-muted hover:text-app-ink sm:col-span-3 sm:justify-self-end sm:px-4 md:w-fit"
                          >
                            <RotateCcw className="size-4" />
                            Limpar
                          </Button>
                        </div>
                      </motion.div>
                    ) : null}
                  </div>

                  {selectedApplications.length ? (
                    filteredApplications.length ? (
                      <div className="grid gap-4 p-4">
                        {paginatedApplications.map((applicant) => (
                          <article
                            key={applicant.id}
                            role="link"
                            tabIndex={0}
                            onClick={() =>
                              router.push(
                                getApplicationDetailHref(
                                  applicant.id,
                                  selectedProperty?.id
                                )
                              )
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                router.push(
                                  getApplicationDetailHref(
                                    applicant.id,
                                    selectedProperty?.id
                                  )
                                );
                              }
                            }}
                            className="group cursor-pointer rounded-[1.75rem] border border-app-border bg-app-bg p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-app-border-strong hover:bg-app-surface-muted/45 hover:shadow-md hover:shadow-app-shadow/6 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 sm:p-5"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-lg font-semibold tracking-tight text-app-ink">
                                    {applicant.applicantName}
                                  </h3>
                                  <time
                                    className="rounded-full bg-app-surface px-2.5 py-1 text-xs font-medium text-app-text-subtle shadow-sm ring-1 ring-app-border/70 sm:hidden"
                                    dateTime={applicant.submittedAt}
                                    title={formatApplicationFullDate(
                                      applicant.submittedAt
                                    )}
                                  >
                                    {formatApplicationDate(applicant.submittedAt)}
                                  </time>
                                </div>
                                <p className="mt-1 text-sm font-medium text-app-text-muted">
                                  {applicant.submissionType === "interest"
                                    ? "Pedido de visita"
                                    : "Candidatura completa"}
                                </p>
                              </div>

                              <div
                                className="flex items-center gap-2 sm:justify-end"
                                onClick={(event) => event.stopPropagation()}
                              >
                                <time
                                  className="hidden shrink-0 rounded-full bg-app-surface px-3 py-1.5 text-xs font-medium text-app-text-subtle shadow-sm ring-1 ring-app-border/70 sm:inline-flex"
                                  dateTime={applicant.submittedAt}
                                  title={formatApplicationFullDate(
                                    applicant.submittedAt
                                  )}
                                >
                                  {formatApplicationDate(applicant.submittedAt)}
                                </time>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "rounded-full border bg-app-surface px-3 py-1.5 text-sm font-medium shadow-sm",
                                    applicationStatusChipClass[
                                      applicant.status
                                    ]
                                  )}
                                >
                                  {applicationStatusShortLabels[applicant.status] ??
                                    statusLabels[applicant.status]}
                                </Badge>
                                <span
                                  ref={
                                    openOptionsFor === applicant.id
                                      ? optionsMenuRef
                                      : null
                                  }
                                  className="relative inline-flex"
                                >
                                  <Button
                                    size="icon"
                                    variant="outline"
                                    className="size-10 cursor-pointer rounded-2xl bg-app-surface shadow-sm hover:bg-app-surface-muted"
                                    aria-label={`Opções para ${applicant.applicantName}`}
                                    aria-expanded={
                                      openOptionsFor === applicant.id
                                    }
                                    onClick={() =>
                                      setOpenOptionsFor((current) =>
                                        current === applicant.id
                                          ? null
                                          : applicant.id
                                      )
                                    }
                                  >
                                    <MoreHorizontal className="size-4" />
                                  </Button>
                                  {openOptionsFor === applicant.id ? (
                                    <motion.div
                                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      transition={{
                                        duration: 0.16,
                                        ease: "easeOut"
                                      }}
                                      className="absolute right-0 top-12 z-20 w-[min(12rem,calc(100vw-2rem))] origin-top-right overflow-hidden rounded-2xl border border-app-border bg-app-surface p-1 shadow-xl shadow-app-shadow/10 max-sm:right-0"
                                    >
                                      <Link
                                        href={getApplicationDetailHref(
                                          applicant.id,
                                          selectedProperty?.id
                                        )}
                                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-app-text-strong transition-colors hover:bg-app-surface-muted"
                                      >
                                        <MessageSquareText className="size-4 text-app-text-faint" />
                                        Ver detalhe
                                      </Link>
                                      {applicant.status !== "rejected" &&
                                      applicant.status !== "accepted" ? (
                                        <button
                                          type="button"
                                          disabled={
                                            busyAction ===
                                            `${applicant.id}:rejected`
                                          }
                                          onClick={() =>
                                            rejectApplication(
                                              applicant.id,
                                              applicant.applicantName
                                            )
                                          }
                                          className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-state-danger-fg transition-colors hover:bg-state-danger-bg disabled:pointer-events-none disabled:opacity-50"
                                        >
                                          <Archive className="size-4" />
                                          Recusar candidatura
                                        </button>
                                      ) : null}
                                    </motion.div>
                                  ) : null}
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 grid gap-3 md:grid-cols-3">
                              <div className="rounded-2xl bg-app-surface px-4 py-3 shadow-sm ring-1 ring-app-border/55">
                                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-app-text-subtle">
                                  Rend.
                                </p>
                                <p className="mt-1 text-sm font-medium text-app-text-strong">
                                  {formatCurrency(applicant.monthlyIncome)}/mês
                                </p>
                              </div>
                              <div className="rounded-2xl bg-app-surface px-4 py-3 shadow-sm ring-1 ring-app-border/55">
                                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-app-text-subtle">
                                  Docs
                                </p>
                                <p className="mt-1 text-sm font-medium text-app-text-strong">
                                  {applicant.documentsStatus === "Sem documentos"
                                    ? "Sem docs"
                                    : applicant.documentsStatus}
                                </p>
                              </div>
                              <div className="rounded-2xl bg-app-surface px-4 py-3 shadow-sm ring-1 ring-app-border/55">
                                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-app-text-subtle">
                                  Nota
                                </p>
                                <p className="mt-1 line-clamp-1 text-sm font-medium text-app-text-strong">
                                  {applicant.message || "Sem nota"}
                                </p>
                              </div>
                            </div>
                          </article>
                        ))}
                        {totalApplicationPages > 1 ? (
                          <div className="flex flex-col gap-3 border-t border-app-border/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-app-text-subtle">
                              Página {applicationsPage} de{" "}
                              {totalApplicationPages} ·{" "}
                              {filteredApplications.length} interessados
                            </p>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                disabled={applicationsPage === 1}
                                onClick={() =>
                                  setApplicationsPage((page) =>
                                    Math.max(1, page - 1)
                                  )
                                }
                                className="h-9 cursor-pointer rounded-full bg-app-surface px-3"
                              >
                                Anterior
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                disabled={
                                  applicationsPage === totalApplicationPages
                                }
                                onClick={() =>
                                  setApplicationsPage((page) =>
                                    Math.min(totalApplicationPages, page + 1)
                                  )
                                }
                                className="h-9 cursor-pointer rounded-full bg-app-surface px-3"
                              >
                                Seguinte
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="grid place-items-center px-5 py-12 text-center">
                        <div className="grid size-14 place-items-center rounded-2xl bg-app-surface-subtle text-app-text-subtle">
                          <Inbox className="size-6" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold">
                          Nenhum interessado corresponde aos filtros.
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-6 text-app-text-subtle">
                          Experimente limpar a pesquisa ou escolher outro estado
                          para voltar a ver candidatos.
                        </p>
                      </div>
                    )
                  ) : (
                    <div className="grid place-items-center px-5 py-12 text-center">
                      <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <DoorOpen className="size-6" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold">
                        Ainda não há interessados neste imóvel.
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-app-text-subtle">
                        Assim que a página estiver publicada e partilhada, os
                        pedidos de visita e candidaturas ficam organizados aqui.
                      </p>
                    </div>
                  )}
                </motion.section>
              </section>
            ) : null}
          </motion.div>
        )}
      </div>
    </motion.main>
  );
}

function FilterSelect({
  label,
  onChange,
  options,
  value
}: {
  label: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  value: string;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full min-w-0 cursor-pointer appearance-none rounded-full border border-app-border bg-app-surface px-4 pr-9 text-sm font-medium text-app-text-muted outline-none transition-colors hover:border-app-border-strong focus-visible:border-primary/70 focus-visible:ring-3 focus-visible:ring-primary/12"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-app-text-faint" />
    </label>
  );
}

function EmptyDashboard() {
  return (
    <motion.section
      variants={dashboardFade}
      className="overflow-hidden rounded-[2.4rem] border border-app-surface/80 bg-app-surface shadow-xl shadow-app-shadow/5"
    >
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_420px] lg:items-center">
        <div>
          <Badge
            variant="outline"
            className="mb-4 rounded-full border-primary/20 bg-primary/8 px-3 py-1 text-primary"
          >
            Primeiro imóvel
          </Badge>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Crie a primeira página pública para começar a receber interessados.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-app-text-muted">
            Crie uma página clara para o imóvel, partilhe o link com
            interessados e acompanhe pedidos de visita ou candidaturas no mesmo
            painel.
          </p>
          <Link
            href={APP_ROUTES.newProperty}
            className={buttonVariants({
              className:
                "mt-6 h-12 cursor-pointer rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
            })}
          >
            Arrendar imóvel
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-app-overlay p-4 text-app-inverse">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(47,111,94,0.028),transparent_34%)]" />
          <div className="relative rounded-[1.5rem] bg-app-surface/10 p-4 backdrop-blur-md">
            <div className="relative h-52 overflow-hidden rounded-[1.25rem] bg-app-ink/90">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=86"
                alt="Casa moderna"
                fill
                sizes="420px"
                className="object-cover opacity-85"
              />
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-app-inverse/52">
                  Preview pública
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  T2 luminoso em Almada
                </h3>
                <p className="mt-1 text-sm text-app-inverse/62">
                  Página pronta para partilhar
                </p>
              </div>
              <FileText className="size-5 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
