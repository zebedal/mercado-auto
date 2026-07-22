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
  MapPin,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  PlayCircle,
  Plus,
  Trash2
} from "lucide-react";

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
      className: "bg-amber-50 text-amber-700 border-amber-200"
    },
    published: {
      label: "Publicado",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200"
    },
    paused: {
      label: "Pausado",
      className: "bg-slate-100 text-slate-700 border-slate-200"
    },
    archived: {
      label: "Arquivado",
      className: "bg-amber-50 text-amber-700 border-amber-200"
    }
  };

const applicationStatusChipClass: Record<ApplicationStatus, string> = {
  new: "border-emerald-200 bg-emerald-50 text-emerald-700",
  reviewing: "border-emerald-200 bg-emerald-50 text-emerald-700",
  visit_requested: "border-sky-200 bg-sky-50 text-sky-700",
  visit_scheduled: "border-sky-200 bg-sky-50 text-sky-700",
  visited: "border-sky-200 bg-sky-50 text-sky-700",
  invited_to_apply: "border-slate-200 bg-slate-100 text-slate-700",
  application_submitted: "border-slate-200 bg-slate-100 text-slate-700",
  shortlisted: "border-slate-200 bg-slate-100 text-slate-700",
  rejected: "border-slate-200 bg-slate-100 text-slate-700",
  accepted: "border-slate-200 bg-slate-100 text-slate-700",
  withdrawn: "border-slate-200 bg-slate-100 text-slate-500"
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
      className="min-h-screen bg-[#fffdfa] text-foreground"
    >
      {toast ? (
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="fixed left-1/2 top-5 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-3xl border border-emerald-100 bg-white/94 p-4 text-sm shadow-2xl shadow-slate-900/14 backdrop-blur-2xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="size-4" />
            </span>
            <div>
              <p className="font-semibold text-foreground">{toast.title}</p>
              <p className="mt-1 leading-5 text-slate-600">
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
                    ? "bg-red-50 text-red-600"
                    : "bg-amber-50 text-amber-600"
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
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm font-semibold text-slate-900">
                  {confirmAction.property.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {confirmAction.property.typology} ·{" "}
                  {confirmAction.property.locality}
                </p>
              </div>
            ) : null}
          </div>

          <DialogFooter className="rounded-b-[2rem] border-slate-200 bg-slate-50/80 p-4">
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 cursor-pointer rounded-full bg-white px-5"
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
                "h-11 cursor-pointer rounded-full px-5 text-white",
                confirmAction?.type === "delete"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-amber-600 hover:bg-amber-700"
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
        className="sticky top-0 z-40 border-b border-slate-200 bg-white/82 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href={APP_ROUTES.home}
            className="flex items-center gap-2.5"
            aria-label="CasaPronta, início"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-foreground text-white">
              <KeyRound className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              CasaPronta
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-slate-100 p-1 text-sm md:flex">
            <span className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 font-medium shadow-sm">
              <Home className="size-4 text-primary" />
              Imóveis
            </span>
            <span className="inline-flex h-8 items-center gap-2 rounded-full px-3 text-slate-600">
              <Inbox className="size-4" />
              Interessados
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={APP_ROUTES.newProperty}
              className={buttonVariants({
                className:
                  "h-9 cursor-pointer rounded-full bg-foreground px-4 text-white hover:bg-foreground/90"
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
            <p className="text-sm font-medium text-slate-500">Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Os seus imóveis
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Acompanhe páginas públicas e interessados sem sair do mesmo
              painel.
            </p>
          </div>
        </motion.section>

        {dataError ? (
          <motion.div
            variants={dashboardFade}
            className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
          >
            Não consegui carregar tudo da base de dados: {dataError}
          </motion.div>
        ) : null}

        {actionError ? (
          <motion.div
            variants={dashboardFade}
            className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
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
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Imóveis
                  </h2>
                  <p className="text-sm text-slate-500">
                    {publishedPropertiesCount} publicado
                    {publishedPropertiesCount === 1 ? "" : "s"}
                  </p>
                </div>
                <Link
                  href={APP_ROUTES.newProperty}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-10 cursor-pointer rounded-full bg-white"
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
                        "relative w-full cursor-pointer overflow-hidden rounded-[1.7rem] border bg-white p-4 text-left shadow-sm transition-all hover:border-emerald-300/70 hover:shadow-lg hover:shadow-emerald-900/5",
                        isSelected
                          ? "border-emerald-300 bg-emerald-50/70 shadow-md shadow-emerald-900/8 ring-4 ring-emerald-100"
                          : "border-slate-200"
                      )}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="selected-property-card-indicator"
                          className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-emerald-500"
                          transition={{ duration: 0.28, ease: "easeOut" }}
                        />
                      ) : null}

                      <div className="flex gap-4">
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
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
                              className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-white"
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
                                  ? "font-medium text-emerald-700"
                                  : "text-slate-400"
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
                                ? "text-emerald-950"
                                : "text-foreground"
                            )}
                          >
                            {property.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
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
                  <Card className="overflow-hidden rounded-[2rem] border-slate-200 bg-white shadow-sm">
                    <CardContent className="p-0">
                      <div className="relative min-h-[300px] overflow-hidden bg-slate-100">
                        <Image
                          src={selectedProperty.imageUrls[0]}
                          alt={selectedProperty.title}
                          fill
                          priority
                          sizes="(min-width: 1280px) 780px, 100vw"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/78 via-slate-950/16 to-transparent" />
                        <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
                          <Badge className="rounded-full bg-white/18 text-white backdrop-blur-md hover:bg-white/18">
                            {
                              applicationModeLabels[
                                selectedProperty.applicationMode
                              ]
                            }
                          </Badge>
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full border bg-white/90 backdrop-blur",
                              statusMeta[selectedProperty.status].className
                            )}
                          >
                            {statusMeta[selectedProperty.status].label}
                          </Badge>
                        </div>
                        <div className="absolute bottom-5 left-5 right-5 text-white">
                          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                            <div>
                              <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                                {selectedProperty.title}
                              </h2>
                              <p className="mt-2 text-sm text-white/78">
                                {selectedProperty.locality},{" "}
                                {selectedProperty.municipality}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {selectedProperty.status === "published" ? (
                                <Link
                                  href={publicPath}
                                  className={buttonVariants({
                                    className:
                                      "h-10 cursor-pointer rounded-full bg-white px-4 text-slate-950 hover:bg-white/92"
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
                                className={buttonVariants({
                                  variant: "outline",
                                  className:
                                    "h-10 cursor-pointer rounded-full border-white/35 bg-white/14 px-4 text-white backdrop-blur-md hover:bg-white/22 hover:text-white"
                                })}
                              >
                                <Pencil className="size-4" />
                                Editar
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-3 p-5 sm:grid-cols-4">
                        {[
                          {
                            label: "Renda",
                            value:
                              formatCurrency(selectedProperty.rentMonthly) +
                              "/mês"
                          },
                          {
                            label: "Tipologia",
                            value: selectedProperty.typology
                          },
                          {
                            label: "Área",
                            value: String(selectedProperty.areaSqm) + " m²"
                          },
                          {
                            label: "Interessados",
                            value: String(selectedProperty.applicationCount)
                          }
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="rounded-2xl bg-slate-50 p-4"
                          >
                            <p className="text-sm text-slate-500">
                              {item.label}
                            </p>
                            <p className="mt-1 font-semibold tracking-tight">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-3 border-t border-slate-100 p-5 xl:grid-cols-[1fr_auto] xl:items-center">
                        <div className="min-w-0 rounded-2xl bg-slate-50 p-3">
                          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                            Link público
                          </p>
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-600">
                              {publicLink}
                            </span>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={copyLink}
                              className="size-8 shrink-0 cursor-pointer bg-white"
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

                        <div className="flex flex-col gap-2 sm:flex-row xl:justify-end">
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
                              className="h-11 cursor-pointer rounded-full bg-white"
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
                            className="h-11 cursor-pointer rounded-full border-amber-200 bg-white px-5 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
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
                            className="h-11 cursor-pointer rounded-full border-red-300 bg-red-50 px-5 text-red-700 hover:bg-red-100 hover:text-red-900"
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
                  className="rounded-[2rem] border border-slate-200 bg-white shadow-sm"
                >
                  <div className="border-b border-slate-200 p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-xl font-semibold tracking-tight">
                          Interessados recentes
                        </h2>
                        <p className="text-sm text-slate-500">
                          Pedidos de visita e candidaturas recebidos neste
                          imóvel.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="w-fit rounded-full bg-slate-50"
                        >
                          {filteredApplications.length} de{" "}
                          {selectedProperty.applicationCount}
                        </Badge>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setIsFiltersOpen((current) => !current)
                          }
                          aria-expanded={isFiltersOpen}
                          className={cn(
                            "h-9 cursor-pointer rounded-full bg-white px-3",
                            hasActiveFilters || isFiltersOpen
                              ? "border-primary/35 bg-primary/8 text-primary hover:bg-primary/12"
                              : ""
                          )}
                        >
                          <Filter className="size-4" />
                          Filtros
                          {hasActiveFilters ? (
                            <span className="ml-0.5 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                              !
                            </span>
                          ) : null}
                        </Button>
                      </div>
                    </div>

                    {isFiltersOpen ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -6 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div className="grid gap-3 xl:grid-cols-[1fr_180px_180px_190px_auto]">
                          <Input
                            value={applicationSearch}
                            onChange={(event) =>
                              setApplicationSearch(event.target.value)
                            }
                            placeholder="Pesquisar por nome, mensagem ou situação"
                            className="h-10 rounded-full bg-white px-4"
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
                            className="h-10 cursor-pointer rounded-full px-3 text-slate-500 hover:text-foreground xl:w-fit"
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
                      <div className="divide-y divide-slate-100">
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
                            className="grid cursor-pointer gap-4 p-5 transition-colors hover:bg-slate-50/70 xl:grid-cols-[1fr_180px_64px] xl:items-center"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-semibold">
                                      {applicant.applicantName}
                                    </h3>
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        "rounded-full border",
                                        applicationStatusChipClass[
                                          applicant.status
                                        ]
                                      )}
                                    >
                                      {statusLabels[applicant.status]}
                                    </Badge>
                                  </div>
                                  <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {applicant.message}
                                  </p>
                                </div>
                                <time
                                  className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-right text-xs font-medium text-slate-500"
                                  dateTime={applicant.submittedAt}
                                  title={formatApplicationFullDate(
                                    applicant.submittedAt
                                  )}
                                >
                                  {formatApplicationDate(applicant.submittedAt)}
                                </time>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm text-slate-500">
                                Rendimento
                              </p>
                              <p className="font-semibold">
                                {formatCurrency(applicant.monthlyIncome)}/mês
                              </p>
                            </div>
                            <div
                              className="flex items-center gap-2 xl:justify-end"
                              onClick={(event) => event.stopPropagation()}
                            >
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
                                  className="cursor-pointer bg-white"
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
                                    className="absolute left-0 top-10 z-20 w-[min(12rem,calc(100vw-2rem))] origin-top-left overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10 max-sm:left-1/2 max-sm:-translate-x-1/2"
                                  >
                                    <Link
                                      href={getApplicationDetailHref(
                                        applicant.id,
                                        selectedProperty?.id
                                      )}
                                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                      <MessageSquareText className="size-4 text-slate-400" />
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
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:pointer-events-none disabled:opacity-50"
                                      >
                                        <Archive className="size-4" />
                                        Recusar candidatura
                                      </button>
                                    ) : null}
                                  </motion.div>
                                ) : null}
                              </span>
                            </div>
                          </article>
                        ))}
                        {totalApplicationPages > 1 ? (
                          <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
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
                                className="h-9 cursor-pointer rounded-full bg-white px-3"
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
                                className="h-9 cursor-pointer rounded-full bg-white px-3"
                              >
                                Seguinte
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="grid place-items-center px-5 py-12 text-center">
                        <div className="grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                          <Inbox className="size-6" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold">
                          Nenhum interessado corresponde aos filtros.
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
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
                      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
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
        className="h-10 w-full cursor-pointer appearance-none rounded-full border border-slate-200 bg-slate-50 px-4 pr-9 text-sm font-medium text-slate-600 outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
    </label>
  );
}

function EmptyDashboard() {
  return (
    <motion.section
      variants={dashboardFade}
      className="overflow-hidden rounded-[2.4rem] border border-white/80 bg-white shadow-xl shadow-slate-900/5"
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
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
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

        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-4 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(242,117,96,0.28),transparent_34%)]" />
          <div className="relative rounded-[1.5rem] bg-white/10 p-4 backdrop-blur-md">
            <div className="relative h-52 overflow-hidden rounded-[1.25rem] bg-slate-800">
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
                <p className="text-xs uppercase tracking-wide text-white/52">
                  Preview pública
                </p>
                <h3 className="mt-1 text-xl font-semibold">
                  T2 luminoso em Almada
                </h3>
                <p className="mt-1 text-sm text-white/62">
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
