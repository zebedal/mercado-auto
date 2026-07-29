"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bath,
  Camera,
  BedDouble,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FileText,
  Home,
  KeyRound,
  Images,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Sparkles,
  SquareStack,
  X
} from "lucide-react";

import { APPLICATION_DOCUMENT_FIELDS } from "@/lib/application-documents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/routes";
import type { ApplicationDocumentKind } from "@/lib/application-documents";
import type { RentalProperty, SubmissionType } from "@/lib/types";
import { cn } from "@/lib/utils";

type PropertyApplicationShellProps = {
  isOwnerPreview?: boolean;
  property: RentalProperty;
  source: "mock" | "supabase";
};

type ApplicationFormValues = {
  applicantFullName: string;
  applicantEmail: string;
  applicantPhone: string;
  householdSummary: string;
  monthlyIncome?: number;
  employmentStatus: string;
  hasGuarantor: string;
  desiredMoveInDate: string;
  message: string;
};

type PropertyToast = {
  type: "success" | "error";
  title: string;
  description: string;
};

const smoothEase = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.58, ease: smoothEase } }
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    currency: "EUR",
    maximumFractionDigits: 0,
    style: "currency"
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

const flowCopy: Record<
  SubmissionType,
  { eyebrow: string; title: string; text: string; submit: string }
> = {
  interest: {
    eyebrow: "Quero visitar",
    title: "Pedir uma visita",
    text: "Deixe o seu contacto e disponibilidade. O proprietário recebe o pedido organizado e pode combinar consigo os próximos passos.",
    submit: "Pedir visita"
  },
  full_application: {
    eyebrow: "Quero avançar",
    title: "Enviar candidatura completa",
    text: "Partilhe já a informação principal sobre o agregado, rendimento e data de entrada para acelerar a análise.",
    submit: "Enviar candidatura"
  }
};

const acceptedDocumentTypes = ["application/pdf", "image/png", "image/jpeg"];
const maxDocumentSizeBytes = 5 * 1024 * 1024;

function RequiredMark() {
  return (
    <span className="text-primary" aria-hidden="true">
      *
    </span>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-state-danger-icon">
      <AlertCircle className="size-3.5" />
      {message}
    </p>
  );
}

function FieldLabel({
  children,
  required = false
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <span className="mb-1.5 block text-sm font-medium text-app-text-strong">
      {children} {required && <RequiredMark />}
    </span>
  );
}

export function PropertyApplicationShell({
  isOwnerPreview = false,
  property,
  source
}: PropertyApplicationShellProps) {
  const defaultType =
    property.applicationMode === "full_application"
      ? "full_application"
      : "interest";
  const [submissionType, setSubmissionType] =
    useState<SubmissionType>(defaultType);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [toast, setToast] = useState<PropertyToast | null>(null);
  const [documentFiles, setDocumentFiles] = useState<
    Record<string, File | null>
  >({});
  const [documentErrors, setDocumentErrors] = useState<
    Record<string, string | null>
  >({});
  const [submittedType, setSubmittedType] = useState<SubmissionType | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset
  } = useForm<ApplicationFormValues>({
    mode: "onBlur",
    defaultValues: {
      applicantFullName: "",
      applicantEmail: "",
      applicantPhone: "",
      householdSummary: "",
      employmentStatus: "",
      hasGuarantor: "false",
      desiredMoveInDate: "",
      message: ""
    }
  });

  const availableFlows = useMemo(() => {
    if (property.applicationMode === "interest_first")
      return ["interest"] as SubmissionType[];
    if (property.applicationMode === "full_application")
      return ["full_application"] as SubmissionType[];
    return ["interest", "full_application"] as SubmissionType[];
  }, [property.applicationMode]);

  const requestedDocumentFields = useMemo(() => {
    const requiredKinds = new Set(property.requiredDocumentKinds);

    return APPLICATION_DOCUMENT_FIELDS.filter((documentField) =>
      requiredKinds.has(documentField.kind)
    );
  }, [property.requiredDocumentKinds]);

  function showToast(nextToast: PropertyToast) {
    setToast(nextToast);
    window.setTimeout(() => setToast(null), 3200);
  }

  async function onSubmit(values: ApplicationFormValues) {
    setSubmitError(null);

    if (isOwnerPreview) {
      setSubmitError(
        "Este imóvel pertence à sua conta, por isso não pode enviar uma candidatura."
      );
      return;
    }

    const isFullApplication = submissionType === "full_application";
    const filesToUpload = isFullApplication
      ? requestedDocumentFields.flatMap((documentField) => {
          const file = documentFiles[documentField.kind];

          return file ? [{ ...documentField, file }] : [];
        })
      : [];

    const formData = new FormData();
    formData.append("propertyId", property.id);
    formData.append("submissionType", submissionType);
    formData.append("applicantFullName", values.applicantFullName);
    formData.append("applicantEmail", values.applicantEmail);
    formData.append("applicantPhone", values.applicantPhone || "");
    formData.append("householdSummary", values.householdSummary || "");
    formData.append(
      "monthlyIncome",
      isFullApplication && values.monthlyIncome
        ? String(values.monthlyIncome)
        : ""
    );
    formData.append(
      "employmentStatus",
      isFullApplication ? values.employmentStatus || "" : ""
    );
    formData.append(
      "hasGuarantor",
      isFullApplication ? values.hasGuarantor : ""
    );
    formData.append("desiredMoveInDate", values.desiredMoveInDate || "");
    formData.append("message", values.message || "");

    for (const documentField of filesToUpload) {
      formData.append(
        `document:${documentField.kind}`,
        documentField.file,
        documentField.file.name
      );
    }

    const response = await fetch("/api/rental-applications", {
      method: "POST",
      body: formData
    });
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      setSubmitError(
        result?.error ??
          "Não foi possível enviar a candidatura. Tente novamente."
      );
      return;
    }

    setSubmittedType(submissionType);
    setDocumentFiles({});
    reset();
  }

  function updateDocumentFile(
    kind: ApplicationDocumentKind,
    fileList: FileList | null
  ) {
    const file = fileList?.[0] ?? null;

    if (!file) {
      setDocumentFiles((current) => ({ ...current, [kind]: null }));
      setDocumentErrors((current) => ({ ...current, [kind]: null }));
      return;
    }

    if (file.size > maxDocumentSizeBytes) {
      setDocumentFiles((current) => ({ ...current, [kind]: null }));
      setDocumentErrors((current) => ({
        ...current,
        [kind]: "O ficheiro não pode exceder 5 MB."
      }));
      return;
    }

    if (file.type && !acceptedDocumentTypes.includes(file.type)) {
      setDocumentFiles((current) => ({ ...current, [kind]: null }));
      setDocumentErrors((current) => ({
        ...current,
        [kind]: "Use PDF, JPG ou PNG."
      }));
      return;
    }

    setDocumentFiles((current) => ({ ...current, [kind]: file }));
    setDocumentErrors((current) => ({ ...current, [kind]: null }));
  }

  const selectedCopy = flowCopy[submissionType];
  const selectedImage =
    property.imageUrls[selectedImageIndex] ?? property.imageUrls[0];
  const hasGalleryThumbnails = property.imageUrls.length > 1;

  function showPreviousImage() {
    setSelectedImageIndex((current) =>
      current === 0 ? property.imageUrls.length - 1 : current - 1
    );
  }

  function showNextImage() {
    setSelectedImageIndex((current) =>
      current === property.imageUrls.length - 1 ? 0 : current + 1
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-app-bg text-foreground">
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          className="fixed right-4 top-4 z-[60] w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-app-surface/70 bg-app-surface/92 p-4 text-sm shadow-2xl shadow-app-shadow/14 backdrop-blur-2xl sm:right-6 sm:top-6"
          role="status"
          aria-live="polite"
        >
          <div className="flex gap-3">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full",
                toast.type === "success"
                  ? "bg-state-success-bg text-state-success-icon"
                  : "bg-state-danger-bg text-state-danger-icon"
              )}
            >
              {toast.type === "success" ? (
                <Check className="size-4" />
              ) : (
                <AlertCircle className="size-4" />
              )}
            </span>
            <div>
              <p className="font-semibold text-foreground">{toast.title}</p>
              <p className="mt-1 leading-5 text-app-text-muted">
                {toast.description}
              </p>
            </div>
          </div>
        </motion.div>
      )}
      <section className="relative min-h-screen px-4 pb-10 pt-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(47,111,94,0.026),transparent_34%),radial-gradient(circle_at_78%_12%,rgba(15,23,42,0.12),transparent_28%)]" />
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: smoothEase }}
          className="relative z-10 mx-auto flex h-16 max-w-[1280px] items-center justify-between rounded-full border border-app-surface/70 bg-app-surface/75 px-3 shadow-sm shadow-app-shadow/5 backdrop-blur-2xl sm:px-5"
        >
          <Link
            href={APP_ROUTES.home}
            className="flex items-center gap-2.5"
            aria-label="CasaPronta, início"
          >
            <span className="grid size-9 place-items-center rounded-full bg-foreground text-app-inverse">
              <KeyRound className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              CasaPronta
            </span>
          </Link>

          <div className="hidden items-center gap-2 text-sm text-app-text-muted md:flex">
            <ShieldCheck className="size-4 text-primary" />
            Dados enviados diretamente ao proprietário
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={APP_ROUTES.home}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-app-border bg-app-surface/70 px-4 text-sm font-medium text-foreground transition-colors hover:bg-app-surface"
            >
              <ArrowLeft className="size-4" />
              Voltar
            </Link>
          </div>
        </motion.header>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-8 pt-10 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-start lg:pt-14">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="min-w-0"
          >
            <motion.div
              variants={fadeUp}
              className="mb-5 flex flex-wrap items-center gap-2"
            >
              <Badge
                variant="outline"
                className="h-7 rounded-full border-primary/20 bg-app-surface/75 px-3 text-primary shadow-sm"
              >
                <Sparkles className="size-3.5" />
                Imóvel publicado
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
            >
              {property.title}
            </motion.h1>

            <motion.div
              variants={fadeUp}
              className="mt-5 flex flex-wrap items-center gap-3 text-sm text-app-text-muted"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-app-surface/75 px-3 py-1.5 shadow-sm">
                <MapPin className="size-4 text-primary" />
                {property.locality}, {property.municipality}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-app-surface/75 px-3 py-1.5 shadow-sm">
                <CalendarClock className="size-4 text-primary" />
                Disponível a {formatDate(property.availableFrom)}
              </span>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-8 overflow-hidden rounded-[2rem] border border-app-surface/70 bg-app-surface p-2 shadow-2xl shadow-app-shadow/10"
            >
              <div
                className={cn(
                  "grid gap-2",
                  hasGalleryThumbnails && "lg:grid-cols-[1fr_220px]"
                )}
              >
                <button
                  type="button"
                  onClick={() => setIsGalleryOpen(true)}
                  className="group relative min-h-[430px] cursor-pointer overflow-hidden rounded-[1.6rem] bg-app-ink text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30"
                >
                  <Image
                    src={selectedImage}
                    alt={`${property.title} — fotografia ${selectedImageIndex + 1}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 820px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-app-overlay/70 via-app-overlay/10 to-transparent" />
                  <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-app-surface/16 px-3 py-1.5 text-sm font-medium text-app-inverse backdrop-blur-xl">
                    <Camera className="size-4" />
                    {selectedImageIndex + 1} / {property.imageUrls.length}
                  </div>
                  <div className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full bg-app-surface px-3 py-1.5 text-sm font-medium text-foreground shadow-sm transition-transform group-hover:-translate-y-0.5">
                    <Images className="size-4 text-primary" />
                    Ver galeria
                  </div>
                  <div className="absolute bottom-5 left-5 max-w-md rounded-2xl border border-app-surface/15 bg-app-overlay/32 px-4 py-3 text-app-inverse backdrop-blur-xl">
                    <p className="text-sm font-medium">
                      {property.locality}, {property.municipality}
                    </p>
                    <p className="mt-1 text-xs text-app-inverse/68">
                      Clique para ver todas as fotografias do imóvel.
                    </p>
                  </div>
                </button>

                {hasGalleryThumbnails ? (
                  <div className="grid grid-cols-4 gap-2 lg:grid-cols-1">
                    {property.imageUrls.slice(0, 4).map((imageUrl, index) => (
                      <button
                        key={`${imageUrl}-${index}`}
                        type="button"
                        onClick={() => {
                          if (index === 3 && property.imageUrls.length > 4) {
                            setIsGalleryOpen(true);
                            return;
                          }

                          setSelectedImageIndex(index);
                        }}
                        className={cn(
                          "group relative min-h-24 cursor-pointer overflow-hidden rounded-2xl bg-app-surface-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30 lg:min-h-0",
                          selectedImageIndex === index
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-white"
                            : "hover:ring-2 hover:ring-primary/35 hover:ring-offset-2 hover:ring-offset-white"
                        )}
                      >
                        <Image
                          src={imageUrl}
                          alt={`${property.title} — miniatura ${index + 1}`}
                          fill
                          sizes="(max-width: 1024px) 25vw, 220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {index === 3 && property.imageUrls.length > 4 && (
                          <span className="absolute inset-0 grid place-items-center bg-app-overlay/58 text-sm font-semibold text-app-inverse backdrop-blur-[1px]">
                            +{property.imageUrls.length - 4} fotos
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </motion.div>

            <motion.div
              variants={stagger}
              className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {[
                [Home, property.typology, "Tipologia"],
                [SquareStack, `${property.areaSqm} m²`, "Área útil"],
                [BedDouble, `${property.bedrooms ?? 2}`, "Quartos"],
                [Bath, `${property.bathrooms ?? 1}`, "Casas de banho"]
              ].map(([Icon, value, label]) => {
                const DetailIcon = Icon as typeof Home;
                return (
                  <motion.div
                    key={String(label)}
                    variants={fadeUp}
                    whileHover={{ y: -4 }}
                    className="rounded-3xl border border-app-border bg-app-surface/78 p-5 shadow-sm backdrop-blur-xl"
                  >
                    <DetailIcon className="mb-7 size-5 text-primary" />
                    <p className="text-3xl font-semibold tracking-tight text-foreground">
                      {String(value)}
                    </p>
                    <h2 className="mt-1 text-sm font-medium text-app-text-subtle">
                      {String(label)}
                    </h2>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.section
              variants={fadeUp}
              className="mt-8 rounded-[2rem] border border-app-border bg-app-surface/80 p-6 shadow-sm backdrop-blur-xl sm:p-8"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm font-medium text-primary">
                    Sobre este imóvel
                  </p>
                  <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
                    Informação essencial antes de pedir visita.
                  </h2>
                </div>
                <div className="rounded-3xl border border-primary/15 bg-accent px-5 py-4 text-primary lg:min-w-48">
                  <p className="text-4xl font-semibold tracking-tight">
                    {property.applicationCount}
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    interessados até agora
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-3xl text-base leading-8 text-app-text-muted">
                {property.description}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-app-surface-muted p-4">
                  <p className="text-2xl font-semibold">
                    {formatCurrency(property.rentMonthly)}
                  </p>
                  <p className="text-sm text-app-text-subtle">renda mensal</p>
                </div>
                <div className="rounded-2xl bg-app-surface-muted p-4">
                  <p className="text-2xl font-semibold">
                    {property.depositMonths}
                  </p>
                  <p className="text-sm text-app-text-subtle">meses de caução</p>
                </div>
                <div className="rounded-2xl bg-app-surface-muted p-4">
                  <p className="text-2xl font-semibold">
                    {formatDate(property.availableFrom)}
                  </p>
                  <p className="text-sm text-app-text-subtle">disponibilidade</p>
                </div>
              </div>
            </motion.section>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.62, ease: smoothEase }}
            className="lg:sticky lg:top-6"
          >
            <Card className="rounded-4xl border-app-surface/70 bg-app-surface/86 p-2 shadow-2xl shadow-app-shadow/12 backdrop-blur-2xl">
              <CardContent className="p-0">
                <div className="rounded-[1.6rem] bg-foreground p-5 text-app-inverse">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-app-inverse/60">Renda mensal</p>
                      <p className="mt-1 text-4xl font-semibold tracking-tight">
                        {formatCurrency(property.rentMonthly)}
                      </p>
                    </div>
                    <Badge className="h-7 rounded-full bg-primary px-3 text-primary-foreground hover:bg-primary">
                      Novo
                    </Badge>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2 text-sm text-app-inverse/72">
                    <span className="rounded-2xl bg-app-surface/10 px-3 py-2">
                      {property.typology}
                    </span>
                    <span className="rounded-2xl bg-app-surface/10 px-3 py-2">
                      {property.areaSqm} m²
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4 grid gap-2">
                    {availableFlows.map((type) => {
                      const isSelected = submissionType === type;

                      return (
                        <motion.button
                          key={type}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => setSubmissionType(type)}
                          aria-pressed={isSelected}
                          className={cn(
                            "group w-full cursor-pointer rounded-2xl border p-4 text-left transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
                            isSelected
                              ? "border-primary bg-accent shadow-sm shadow-primary/10"
                              : "border-app-border bg-app-surface hover:border-primary/60 hover:bg-accent/45 hover:shadow-md hover:shadow-app-shadow/6"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wide text-primary">
                                {flowCopy[type].eyebrow}
                              </p>
                              <h3 className="mt-1 font-semibold text-foreground">
                                {flowCopy[type].title}
                              </h3>
                            </div>
                            <span
                              className={cn(
                                "grid size-8 shrink-0 place-items-center rounded-full transition-all",
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-app-surface-subtle text-app-text-faint group-hover:bg-primary group-hover:text-primary-foreground"
                              )}
                            >
                              {isSelected ? (
                                <CircleCheck className="size-4" />
                              ) : (
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                              )}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-app-text-muted">
                            {flowCopy[type].text}
                          </p>
                          <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                            {isSelected ? "Selecionado" : "Selecionar opção"}
                            {!isSelected && (
                              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  {isOwnerPreview ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-3xl border border-app-border bg-app-surface-muted p-5"
                    >
                      <span className="grid size-10 place-items-center rounded-full bg-app-ink text-app-inverse">
                        <ShieldCheck className="size-5" />
                      </span>
                      <h3 className="mt-4 text-xl font-semibold">
                        Pré-visualização do proprietário.
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-app-text-muted">
                        Este imóvel pertence à sua conta. Pode ver a página
                        pública como os interessados a vêem, mas não pode enviar
                        pedido de visita nem candidatura.
                      </p>
                      <Link
                        href={APP_ROUTES.dashboard}
                        className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-app-inverse transition-colors hover:bg-foreground/90"
                      >
                        Voltar ao dashboard
                      </Link>
                    </motion.div>
                  ) : submittedType ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-3xl border border-state-success-border bg-state-success-bg p-5"
                    >
                      <span className="grid size-10 place-items-center rounded-full bg-state-success-icon text-app-inverse">
                        <Check className="size-5" />
                      </span>
                      <h3 className="mt-4 text-xl font-semibold">
                        {submittedType === "interest" ? "Pedido recebido." : "Candidatura recebida."}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-app-text-muted">
                        {submittedType === "interest"
                          ? "O seu pedido de visita ficou registado. Se quiser avançar já, pode completar a candidatura com os dados e documentos pedidos."
                          : "A sua candidatura ficou registada com sucesso. O proprietário pode agora analisar a informação e responder com próximos passos."}
                      </p>
                      {submittedType === "interest" && availableFlows.includes("full_application") ? (
                        <Button
                          type="button"
                          onClick={() => {
                            setSubmissionType("full_application");
                            setSubmittedType(null);
                            setSubmitError(null);
                          }}
                          className="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-4 text-app-inverse hover:bg-foreground/90"
                        >
                          Completar candidatura
                          <ArrowRight className="size-4" />
                        </Button>
                      ) : null}
                    </motion.div>
                  ) : (
                    <form
                      noValidate
                      onSubmit={handleSubmit(onSubmit)}
                      className="space-y-3"
                    >
                      <div className="rounded-2xl border border-app-border bg-app-surface-muted px-3 py-2 text-xs leading-5 text-app-text-muted">
                        Os campos marcados com <RequiredMark /> são
                        obrigatórios.
                      </div>

                      <label className="block">
                        <FieldLabel required>Nome completo</FieldLabel>
                        <Input
                          id="applicantFullName"
                          aria-invalid={Boolean(errors.applicantFullName)}
                          aria-describedby={
                            errors.applicantFullName
                              ? "applicantFullName-error"
                              : undefined
                          }
                          autoComplete="name"
                          className="h-11 rounded-2xl bg-app-surface"
                          placeholder="Ex: Mariana Costa"
                          {...register("applicantFullName", {
                            required: "Indique o seu nome completo.",
                            minLength: {
                              value: 3,
                              message:
                                "O nome deve ter pelo menos 3 caracteres."
                            }
                          })}
                        />
                        <span id="applicantFullName-error">
                          <FieldError
                            message={errors.applicantFullName?.message}
                          />
                        </span>
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                        <label className="block">
                          <FieldLabel required>Email</FieldLabel>
                          <Input
                            id="applicantEmail"
                            aria-invalid={Boolean(errors.applicantEmail)}
                            aria-describedby={
                              errors.applicantEmail
                                ? "applicantEmail-error"
                                : undefined
                            }
                            autoComplete="email"
                            className="h-11 rounded-2xl bg-app-surface"
                            placeholder="nome@email.pt"
                            type="email"
                            {...register("applicantEmail", {
                              required: "Indique o seu email.",
                              pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: "Indique um email válido."
                              }
                            })}
                          />
                          <span id="applicantEmail-error">
                            <FieldError
                              message={errors.applicantEmail?.message}
                            />
                          </span>
                        </label>

                        <label className="block">
                          <FieldLabel>Telemóvel</FieldLabel>
                          <Input
                            id="applicantPhone"
                            aria-invalid={Boolean(errors.applicantPhone)}
                            aria-describedby={
                              errors.applicantPhone
                                ? "applicantPhone-error"
                                : undefined
                            }
                            autoComplete="tel"
                            className="h-11 rounded-2xl bg-app-surface"
                            placeholder="Ex: 912 345 678"
                            {...register("applicantPhone", {
                              pattern: {
                                value: /^[+()\d\s-]{9,20}$/,
                                message:
                                  "Indique um contacto telefónico válido."
                              }
                            })}
                          />
                          <span id="applicantPhone-error">
                            <FieldError
                              message={errors.applicantPhone?.message}
                            />
                          </span>
                        </label>
                      </div>

                      <label className="block">
                        <FieldLabel
                          required={submissionType === "full_application"}
                        >
                          Agregado
                        </FieldLabel>
                        <Input
                          id="householdSummary"
                          aria-invalid={Boolean(errors.householdSummary)}
                          aria-describedby={
                            errors.householdSummary
                              ? "householdSummary-error"
                              : undefined
                          }
                          className="h-11 rounded-2xl bg-app-surface"
                          placeholder="Ex: casal sem filhos"
                          {...register("householdSummary", {
                            validate: (value) =>
                              submissionType !== "full_application" ||
                              Boolean(value?.trim()) ||
                              "Indique a composição do agregado."
                          })}
                        />
                        <span id="householdSummary-error">
                          <FieldError
                            message={errors.householdSummary?.message}
                          />
                        </span>
                      </label>

                      {submissionType === "full_application" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-3 overflow-hidden"
                        >
                          <label className="block">
                            <FieldLabel required>
                              Rendimento mensal líquido
                            </FieldLabel>
                            <Input
                              id="monthlyIncome"
                              aria-invalid={Boolean(errors.monthlyIncome)}
                              aria-describedby={
                                errors.monthlyIncome
                                  ? "monthlyIncome-error"
                                  : undefined
                              }
                              className="h-11 rounded-2xl bg-app-surface"
                              inputMode="numeric"
                              placeholder="Ex: 2650"
                              type="number"
                              {...register("monthlyIncome", {
                                valueAsNumber: true,
                                validate: (value) => {
                                  if (submissionType !== "full_application")
                                    return true;
                                  if (
                                    typeof value !== "number" ||
                                    !Number.isFinite(value)
                                  )
                                    return "Indique o rendimento mensal líquido.";
                                  if (value < 0)
                                    return "O rendimento não pode ser negativo.";
                                  return true;
                                }
                              })}
                            />
                            <span id="monthlyIncome-error">
                              <FieldError
                                message={errors.monthlyIncome?.message}
                              />
                            </span>
                          </label>

                          <label className="block">
                            <FieldLabel required>
                              Situação profissional
                            </FieldLabel>
                            <Input
                              id="employmentStatus"
                              aria-invalid={Boolean(errors.employmentStatus)}
                              aria-describedby={
                                errors.employmentStatus
                                  ? "employmentStatus-error"
                                  : undefined
                              }
                              className="h-11 rounded-2xl bg-app-surface"
                              placeholder="Ex: contrato sem termo"
                              {...register("employmentStatus", {
                                validate: (value) =>
                                  submissionType !== "full_application" ||
                                  Boolean(value?.trim()) ||
                                  "Indique a sua situação profissional."
                              })}
                            />
                            <span id="employmentStatus-error">
                              <FieldError
                                message={errors.employmentStatus?.message}
                              />
                            </span>
                          </label>

                          <label className="block rounded-2xl border border-app-border bg-app-surface px-3 py-2 text-sm text-app-text-muted">
                            <FieldLabel>Tem fiador?</FieldLabel>
                            <select
                              className="w-full bg-transparent text-foreground outline-none"
                              {...register("hasGuarantor")}
                            >
                              <option value="false">Não / ainda não sei</option>
                              <option value="true">Sim</option>
                            </select>
                          </label>

                          {requestedDocumentFields.length ? (
                            <div className="rounded-3xl border border-app-border bg-app-surface p-4">
                              <div className="flex items-start gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
                                  <FileText className="size-4" />
                                </span>
                                <div>
                                  <h3 className="font-semibold text-foreground">
                                    Documentos da candidatura
                                  </h3>
                                  <p className="mt-1 text-xs leading-5 text-app-text-subtle">
                                    O proprietário pediu estes documentos. Pode
                                    anexar PDF, JPG ou PNG até 5 MB por
                                    documento.
                                  </p>
                                </div>
                              </div>

                              <div className="mt-4 space-y-3">
                                {requestedDocumentFields.map(
                                  (documentField) => (
                                    <label
                                      key={documentField.kind}
                                      className={cn(
                                        "block cursor-pointer rounded-2xl border border-dashed bg-app-surface-muted/70 p-3 transition-colors hover:border-primary/60 hover:bg-accent/40",
                                        documentErrors[documentField.kind]
                                          ? "border-state-danger-border bg-state-danger-bg"
                                          : "border-app-border-strong"
                                      )}
                                    >
                                      <span className="flex items-start justify-between gap-3">
                                        <span>
                                          <span className="block text-sm font-medium text-foreground">
                                            {documentField.label}
                                          </span>
                                          <span className="mt-0.5 block text-xs leading-5 text-app-text-subtle">
                                            {documentField.description}
                                          </span>
                                        </span>
                                        <span className="rounded-full bg-app-surface px-2.5 py-1 text-xs font-medium text-primary shadow-sm">
                                          {documentFiles[documentField.kind]
                                            ?.name
                                            ? "Alterar"
                                            : "Anexar"}
                                        </span>
                                      </span>
                                      <Input
                                        type="file"
                                        accept="application/pdf,image/jpeg,image/png"
                                        className="sr-only"
                                        onChange={(event) =>
                                          updateDocumentFile(
                                            documentField.kind,
                                            event.target.files
                                          )
                                        }
                                      />
                                      {documentFiles[documentField.kind]
                                        ?.name && (
                                        <span className="mt-2 block truncate text-xs font-medium text-app-text-muted">
                                          {
                                            documentFiles[documentField.kind]
                                              ?.name
                                          }
                                        </span>
                                      )}
                                      <FieldError
                                        message={
                                          documentErrors[documentField.kind] ??
                                          undefined
                                        }
                                      />
                                    </label>
                                  )
                                )}
                              </div>
                            </div>
                          ) : null}
                        </motion.div>
                      )}

                      <label className="block">
                        <FieldLabel
                          required={submissionType === "full_application"}
                        >
                          Data pretendida de entrada
                        </FieldLabel>
                        <Input
                          id="desiredMoveInDate"
                          aria-invalid={Boolean(errors.desiredMoveInDate)}
                          aria-describedby={
                            errors.desiredMoveInDate
                              ? "desiredMoveInDate-error"
                              : undefined
                          }
                          className="h-11 rounded-2xl bg-app-surface"
                          type="date"
                          {...register("desiredMoveInDate", {
                            validate: (value) =>
                              submissionType !== "full_application" ||
                              Boolean(value) ||
                              "Indique a data pretendida de entrada."
                          })}
                        />
                        <span id="desiredMoveInDate-error">
                          <FieldError
                            message={errors.desiredMoveInDate?.message}
                          />
                        </span>
                      </label>

                      <label className="block">
                        <FieldLabel>Mensagem ao proprietário</FieldLabel>
                        <Textarea
                          id="message"
                          className="rounded-2xl bg-app-surface"
                          placeholder="Pode indicar disponibilidade para visita ou outros detalhes relevantes."
                          {...register("message")}
                        />
                      </label>

                      {submitError && (
                        <p className="flex gap-2 rounded-2xl border border-state-danger-border bg-state-danger-bg px-3 py-2 text-sm text-state-danger-fg">
                          <AlertCircle className="mt-0.5 size-4 shrink-0" />
                          {submitError}
                        </p>
                      )}

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-12 w-full rounded-full text-sm"
                      >
                        {isSubmitting ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          selectedCopy.submit
                        )}
                        {!isSubmitting && <ArrowRight className="size-4" />}
                      </Button>

                      <p className="flex gap-2 text-xs leading-5 text-app-text-subtle">
                        <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {property.publicNotes}
                      </p>
                    </form>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="mt-4 rounded-3xl border border-app-border bg-app-surface/76 p-4 text-sm text-app-text-muted shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="size-4 text-primary" />
                Como funciona
              </div>
              <div className="mt-3 space-y-2">
                {[
                  "Preenches o pedido",
                  "O proprietário recebe tudo organizado",
                  "Depois combina visita ou próximos passos"
                ].map((step) => (
                  <div
                    key={step}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-app-surface-muted px-3 py-2"
                  >
                    <span>{step}</span>
                    <ChevronRight className="size-4 text-app-text-faint" />
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      </section>

      {isGalleryOpen && (
        <div
          className="fixed inset-0 z-50 bg-app-overlay/92 p-4 text-app-inverse backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria de imagens de ${property.title}`}
        >
          <div className="mx-auto flex h-full max-w-[1280px] flex-col">
            <div className="flex items-center justify-between gap-4 pb-4">
              <div>
                <p className="text-sm text-app-inverse/55">{property.title}</p>
                <h2 className="text-xl font-semibold">
                  Fotografia {selectedImageIndex + 1} de{" "}
                  {property.imageUrls.length}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsGalleryOpen(false)}
                className="grid size-10 cursor-pointer place-items-center rounded-full bg-app-surface/10 text-app-inverse transition-colors hover:bg-app-surface/18 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-app-surface/30"
                aria-label="Fechar galeria"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1.75rem] bg-black">
              <Image
                src={selectedImage}
                alt={`${property.title} — fotografia ampliada ${selectedImageIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
              {property.imageUrls.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPreviousImage}
                    className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-app-surface/12 text-app-inverse backdrop-blur-xl transition-colors hover:bg-app-surface/22 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-app-surface/30"
                    aria-label="Fotografia anterior"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-app-surface/12 text-app-inverse backdrop-blur-xl transition-colors hover:bg-app-surface/22 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-app-surface/30"
                    aria-label="Fotografia seguinte"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {property.imageUrls.map((imageUrl, index) => (
                <button
                  key={imageUrl}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={cn(
                    "relative h-20 w-28 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-app-surface/10 transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-app-surface/30",
                    selectedImageIndex === index
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-app-overlay"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  <Image
                    src={imageUrl}
                    alt={`${property.title} — miniatura ampliada ${index + 1}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
