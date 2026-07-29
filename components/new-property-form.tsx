"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Controller, useForm, useWatch } from "react-hook-form"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  FileText,
  GripVertical,
  ImagePlus,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react"

import { APPLICATION_DOCUMENT_FIELDS, DEFAULT_REQUIRED_DOCUMENT_KINDS } from "@/lib/application-documents"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { APP_ROUTES } from "@/lib/routes"
import type { ApplicationDocumentKind } from "@/lib/application-documents"
import type { PropertyImage } from "@/lib/types"

type NewPropertyFormValues = {
  title: string
  kind: "apartment" | "house" | "room" | "studio"
  typology: string
  locality: string
  municipality: string
  district: string
  addressLine: string
  postalCode: string
  rentMonthly: string
  depositMonths: string
  availableFrom: string
  bedrooms: string
  bathrooms: string
  areaSqm: string
  applicationMode: "interest_first" | "full_application" | "both"
  requiredDocuments: ApplicationDocumentKind[]
  description: string
  publicNotes: string
}

type ApiFieldErrors = Partial<Record<keyof NewPropertyFormValues, string>>

type PlanLimitError = {
  current?: number
  details?: string
  limit?: number | null
  planId?: string
}

type PropertyFormMode = "create" | "edit"

type PropertyImageDraft = PropertyImage & {
  file?: File
  isNew?: boolean
}

type NewPropertyFormProps = {
  initialImages?: PropertyImage[]
  initialValues?: Partial<NewPropertyFormValues>
  mode?: PropertyFormMode
  propertyId?: string
  userEmail: string
}

type UploadResult = {
  error?: string
  details?: string
  uploaded?: Array<{ id: string; clientId: string | null; url: string }>
}

const inputClass = "h-11 rounded-2xl bg-app-surface px-4"

const previewImage = "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=86"
const maxImages = 12
const maxImageSize = 5 * 1024 * 1024
const acceptedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"])

const propertyKindLabels: Record<NewPropertyFormValues["kind"], string> = {
  apartment: "Apartamento",
  house: "Moradia",
  room: "Quarto",
  studio: "Estúdio",
}

const applicationModeSelectLabels: Record<NewPropertyFormValues["applicationMode"], string> = {
  both: "Deixar o interessado escolher",
  interest_first: "Primeiro pedido de visita",
  full_application: "Candidatura completa",
}

function RequiredLabel({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span>{children}</span>
      <span className="text-primary" aria-hidden="true">*</span>
    </span>
  )
}

function applicationModeCopy(mode?: NewPropertyFormValues["applicationMode"]) {
  if (mode === "interest_first") return "Primeiro pedido de visita"
  if (mode === "full_application") return "Candidatura completa"
  return "Visita ou candidatura"
}

function formatImageSize(size?: number) {
  if (!size) return ""
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

function isBlobUrl(url: string) {
  return url.startsWith("blob:")
}

export function NewPropertyForm({ initialImages = [], initialValues, mode = "create", propertyId, userEmail }: NewPropertyFormProps) {
  const router = useRouter()
  const fileInputId = useId()
  const formRef = useRef<HTMLFormElement | null>(null)
  const planLimitErrorRef = useRef<HTMLDivElement | null>(null)
  const submitErrorRef = useRef<HTMLDivElement | null>(null)
  const imageErrorRef = useRef<HTMLDivElement | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [planLimitError, setPlanLimitError] = useState<PlanLimitError | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({})
  const [images, setImages] = useState<PropertyImageDraft[]>(initialImages)
  const [deletedImageIds, setDeletedImageIds] = useState<string[]>([])
  const imagesRef = useRef<PropertyImageDraft[]>(initialImages)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue,
  } = useForm<NewPropertyFormValues>({
    mode: "onBlur",
    defaultValues: {
      kind: "apartment",
      applicationMode: "both",
      requiredDocuments: DEFAULT_REQUIRED_DOCUMENT_KINDS,
      depositMonths: "1",
      ...initialValues,
    },
  })

  const previewValues = useWatch({ control })
  const selectedRequiredDocuments = previewValues.requiredDocuments ?? DEFAULT_REQUIRED_DOCUMENT_KINDS
  const previewImages = useMemo(() => images.map((image) => image.url), [images])
  const imageIds = useMemo(() => images.map((image) => image.id), [images])

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => {
        if (image.isNew && isBlobUrl(image.url)) URL.revokeObjectURL(image.url)
      })
    }
  }, [])

  function scrollToElement(element: HTMLElement | null) {
    element?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  function scrollToFirstInvalidField() {
    window.requestAnimationFrame(() => {
      const invalidField = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")

      if (!invalidField) return

      invalidField.scrollIntoView({ behavior: "smooth", block: "center" })

      if (invalidField instanceof HTMLInputElement || invalidField instanceof HTMLTextAreaElement || invalidField instanceof HTMLSelectElement) {
        invalidField.focus({ preventScroll: true })
      }
    })
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return

    setImageError(null)

    const files = Array.from(fileList)

    if (images.length + files.length > maxImages) {
      setImageError(`Pode carregar no máximo ${maxImages} fotografias por imóvel.`)
      window.requestAnimationFrame(() => scrollToElement(imageErrorRef.current))
      return
    }

    const nextImages: PropertyImageDraft[] = []

    for (const file of files) {
      if (!acceptedImageTypes.has(file.type)) {
        setImageError("Só pode carregar imagens JPG, PNG ou WebP.")
        window.requestAnimationFrame(() => scrollToElement(imageErrorRef.current))
        return
      }

      if (file.size > maxImageSize) {
        setImageError("Cada fotografia pode ter no máximo 5MB.")
        window.requestAnimationFrame(() => scrollToElement(imageErrorRef.current))
        return
      }

      nextImages.push({
        id: crypto.randomUUID(),
        url: URL.createObjectURL(file),
        file,
        isNew: true,
        altText: file.name,
        storagePath: "",
        position: images.length + nextImages.length,
      })
    }

    setImages((currentImages) => [...currentImages, ...nextImages])
  }

  function removeImage(imageId: string) {
    setImages((currentImages) => {
      const image = currentImages.find((item) => item.id === imageId)
      if (image?.isNew && isBlobUrl(image.url)) URL.revokeObjectURL(image.url)
      if (image && !image.isNew) setDeletedImageIds((current) => [...new Set([...current, image.id])])
      return currentImages.filter((item) => item.id !== imageId)
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setImages((currentImages) => {
      const oldIndex = currentImages.findIndex((image) => image.id === active.id)
      const newIndex = currentImages.findIndex((image) => image.id === over.id)

      if (oldIndex === -1 || newIndex === -1) return currentImages

      return arrayMove(currentImages, oldIndex, newIndex).map((image, position) => ({ ...image, position }))
    })
  }

  async function syncImages(savedPropertyId: string) {
    const newImages = images.filter((image) => image.isNew && image.file)
    const uploadedIdByClientId = new Map<string, string>()

    if (deletedImageIds.length) {
      const deleteResponse = await fetch(`/api/properties/${savedPropertyId}/images`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageIds: deletedImageIds }),
      })
      const deleteResult = await deleteResponse.json().catch(() => null)

      if (!deleteResponse.ok) {
        throw new Error(deleteResult?.details ? `${deleteResult.error} Detalhe: ${deleteResult.details}` : deleteResult?.error ?? "Não foi possível remover fotografias.")
      }
    }

    if (newImages.length) {
      const formData = new FormData()
      newImages.forEach((image) => {
        if (!image.file) return
        formData.append("images", image.file)
        formData.append("clientIds", image.id)
      })

      const uploadResponse = await fetch(`/api/properties/${savedPropertyId}/images`, {
        method: "POST",
        body: formData,
      })
      const uploadResult = (await uploadResponse.json().catch(() => null)) as UploadResult | null

      if (!uploadResponse.ok) {
        throw new Error(uploadResult && "error" in uploadResult ? String(uploadResult.error) : "Não foi possível carregar as fotografias.")
      }

      uploadResult?.uploaded?.forEach((image) => {
        if (image.clientId) uploadedIdByClientId.set(image.clientId, image.id)
      })
    }

    const finalImageIds = images
      .map((image) => (image.isNew ? uploadedIdByClientId.get(image.id) : image.id))
      .filter((imageId): imageId is string => Boolean(imageId))

    if (finalImageIds.length) {
      const reorderResponse = await fetch(`/api/properties/${savedPropertyId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageIds: finalImageIds }),
      })
      const reorderResult = await reorderResponse.json().catch(() => null)

      if (!reorderResponse.ok) {
        throw new Error(reorderResult?.details ? `${reorderResult.error} Detalhe: ${reorderResult.details}` : reorderResult?.error ?? "Não foi possível guardar a ordem das fotografias.")
      }
    }
  }

  async function onSubmit(values: NewPropertyFormValues) {
    setSubmitError(null)
    setPlanLimitError(null)
    setImageError(null)
    setFieldErrors({})

    const response = await fetch(mode === "edit" && propertyId ? `/api/properties/${propertyId}` : "/api/properties", {
      method: mode === "edit" ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      if (result?.code === "plan_limit_reached") {
        setPlanLimitError({
          current: result.current,
          details: result.details,
          limit: result.limit,
          planId: result.planId,
        })
        setSubmitError(null)
        window.requestAnimationFrame(() => scrollToElement(planLimitErrorRef.current))
        return
      }

      setSubmitError(
        result?.details
          ? `${result.error ?? "Não foi possível criar o imóvel."} Detalhe: ${result.details}`
          : result?.error ?? "Não foi possível criar o imóvel."
      )
      setFieldErrors(result?.errors ?? {})
      window.requestAnimationFrame(() => {
        if (result?.errors && Object.keys(result.errors).length > 0) {
          scrollToFirstInvalidField()
          return
        }

        scrollToElement(submitErrorRef.current)
      })
      return
    }

    const savedPropertyId = result?.property?.id ?? propertyId

    if (!savedPropertyId) {
      setSubmitError("O imóvel foi guardado, mas não conseguimos confirmar o identificador para carregar as fotografias.")
      window.requestAnimationFrame(() => scrollToElement(submitErrorRef.current))
      return
    }

    try {
      await syncImages(savedPropertyId)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "O imóvel foi guardado, mas as fotografias não ficaram atualizadas.")
      window.requestAnimationFrame(() => scrollToElement(submitErrorRef.current))
      return
    }

    router.push(mode === "create" ? `${APP_ROUTES.dashboard}?published=1` : APP_ROUTES.dashboard)
    router.refresh()
  }

  function fieldError(field: keyof NewPropertyFormValues) {
    return errors[field]?.message || fieldErrors[field]
  }

  function toggleRequiredDocument(kind: ApplicationDocumentKind) {
    const nextRequiredDocuments = selectedRequiredDocuments.includes(kind)
      ? selectedRequiredDocuments.filter((documentKind) => documentKind !== kind)
      : [...selectedRequiredDocuments, kind]

    setValue("requiredDocuments", nextRequiredDocuments, { shouldDirty: true, shouldTouch: true })
  }

  return (
    <main className="min-h-screen bg-app-bg text-foreground">
      <section className="sticky top-0 z-40 border-b border-app-border bg-app-surface/82 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1280px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href={APP_ROUTES.dashboard} className="inline-flex items-center gap-2 text-sm font-medium text-app-text-muted transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            Voltar ao dashboard
          </Link>
          <span className="rounded-full bg-app-surface-subtle px-3 py-1 text-xs font-medium text-app-text-muted">{userEmail}</span>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:px-8 lg:py-10">
        <form ref={formRef} onSubmit={handleSubmit(onSubmit, scrollToFirstInvalidField)} className="rounded-[2.25rem] border border-app-border bg-app-surface p-5 shadow-xl shadow-app-shadow/6 sm:p-7">
          <div className="mb-7">
            <Badge variant="outline" className="mb-4 rounded-full border-primary/20 bg-primary/8 px-3 py-1 text-primary">
              {mode === "edit" ? "Editar imóvel" : "Novo imóvel"}
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{mode === "edit" ? "Editar imóvel" : "Arrendar imóvel"}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-app-text-muted">
              {mode === "edit"
                ? "Atualize os dados, organize a galeria e confirme como a página pública fica antes de publicar."
                : "Preencha os dados essenciais, carregue fotografias e publique a página do imóvel num só passo. À direita vê a preview pública a ganhar forma."}
            </p>
          </div>

          {planLimitError ? (
            <div ref={planLimitErrorRef} className="mb-5 rounded-3xl border border-state-warning-border bg-state-warning-bg p-4 text-sm text-state-warning-fg">
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-state-warning-fg" />
                <div>
                  <p className="font-semibold">O seu plano atual não permite publicar mais imóveis.</p>
                  <p className="mt-1 leading-6 text-state-warning-fg">
                    {planLimitError.details ?? "Arquive um imóvel ativo ou escolha um plano superior para continuar."}
                  </p>
                  <Link href={APP_ROUTES.plans} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-app-inverse transition-colors hover:bg-foreground/90">
                    Ver planos
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          {submitError ? (
            <div ref={submitErrorRef} className="mb-5 flex gap-3 rounded-2xl border border-state-danger-border bg-state-danger-bg p-4 text-sm text-state-danger-fg">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <div className="grid gap-7">
            <section>
              <h2 className="text-xl font-semibold tracking-tight">Dados principais</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium md:col-span-2">
                  <RequiredLabel>Título do anúncio</RequiredLabel>
                  <Input className={inputClass} placeholder="Ex: T2 luminoso em Almada" aria-invalid={!!fieldError("title")} {...register("title", { required: "O título é obrigatório." })} />
                  {fieldError("title") ? <span className="text-xs text-state-danger-icon">{fieldError("title")}</span> : null}
                </label>

                <label className="grid gap-1.5 text-sm font-medium">
                  Tipo de imóvel
                  <Controller
                    control={control}
                    name="kind"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-11 w-full cursor-pointer rounded-2xl bg-app-surface px-4 py-0 text-sm">
                          <span className="min-w-0 flex-1 truncate text-left">{propertyKindLabels[field.value]}</span>
                        </SelectTrigger>
                        <SelectContent
                          align="start"
                          alignItemWithTrigger={false}
                          collisionAvoidance={{ side: "shift", align: "shift", fallbackAxisSide: "none" }}
                          className="rounded-2xl"
                        >
                          <SelectItem value="apartment">Apartamento</SelectItem>
                          <SelectItem value="house">Moradia</SelectItem>
                          <SelectItem value="room">Quarto</SelectItem>
                          <SelectItem value="studio">Estúdio</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </label>

                <label className="grid gap-1.5 text-sm font-medium">
                  <RequiredLabel>Tipologia</RequiredLabel>
                  <Input className={inputClass} placeholder="T2" aria-invalid={!!fieldError("typology")} {...register("typology", { required: "A tipologia é obrigatória." })} />
                  {fieldError("typology") ? <span className="text-xs text-state-danger-icon">{fieldError("typology")}</span> : null}
                </label>

                <label className="grid gap-1.5 text-sm font-medium">
                  <RequiredLabel>Renda mensal (€)</RequiredLabel>
                  <Input className={inputClass} type="number" min="1" placeholder="1200" aria-invalid={!!fieldError("rentMonthly")} {...register("rentMonthly", { required: "A renda é obrigatória." })} />
                  {fieldError("rentMonthly") ? <span className="text-xs text-state-danger-icon">{fieldError("rentMonthly")}</span> : null}
                </label>

                <label className="grid gap-1.5 text-sm font-medium">
                  Caução (meses)
                  <Input className={inputClass} type="number" min="0" step="0.5" placeholder="1" {...register("depositMonths")} />
                </label>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold tracking-tight">Localização e características</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  <RequiredLabel>Localidade</RequiredLabel>
                  <Input className={inputClass} placeholder="Almada" aria-invalid={!!fieldError("locality")} {...register("locality", { required: "A localidade é obrigatória." })} />
                  {fieldError("locality") ? <span className="text-xs text-state-danger-icon">{fieldError("locality")}</span> : null}
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Concelho
                  <Input className={inputClass} placeholder="Almada" {...register("municipality")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  <RequiredLabel>Distrito</RequiredLabel>
                  <Input className={inputClass} placeholder="Setúbal" aria-invalid={!!fieldError("district")} {...register("district", { required: "O distrito é obrigatório." })} />
                  {fieldError("district") ? <span className="text-xs text-state-danger-icon">{fieldError("district")}</span> : null}
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Código postal
                  <Input className={inputClass} placeholder="2800-000" {...register("postalCode")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium md:col-span-2">
                  Morada
                  <Input className={inputClass} placeholder="Rua, número, zona" {...register("addressLine")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  <RequiredLabel>Área (m²)</RequiredLabel>
                  <Input className={inputClass} type="number" min="1" placeholder="85" aria-invalid={!!fieldError("areaSqm")} {...register("areaSqm", { required: "A área é obrigatória." })} />
                  {fieldError("areaSqm") ? <span className="text-xs text-state-danger-icon">{fieldError("areaSqm")}</span> : null}
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Disponível a partir de
                  <Input className={inputClass} type="date" {...register("availableFrom")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Quartos
                  <Input className={inputClass} type="number" min="0" placeholder="2" {...register("bedrooms")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Casas de banho
                  <Input className={inputClass} type="number" min="0" placeholder="1" {...register("bathrooms")} />
                </label>
              </div>
            </section>

            <section>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">Fotografias do imóvel</h2>
                  <p className="mt-1 text-sm leading-6 text-app-text-muted">
                    Arraste para ordenar. A primeira fotografia será usada como capa na página pública.
                  </p>
                </div>
                <span className="text-xs font-medium text-app-text-subtle">{images.length}/{maxImages} fotos</span>
              </div>

              <div className="mt-4 rounded-[1.75rem] border border-dashed border-app-border-strong bg-app-surface-muted/80 p-4">
                <input
                  id={fileInputId}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    addFiles(event.target.files)
                    event.target.value = ""
                  }}
                />
                <label htmlFor={fileInputId} className="flex cursor-pointer flex-col items-center justify-center rounded-[1.35rem] border border-app-surface bg-app-surface px-4 py-6 text-center shadow-sm transition hover:border-primary/30 hover:bg-primary/5">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <ImagePlus className="size-5" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-app-ink">Adicionar fotografias</span>
                  <span className="mt-1 text-xs leading-5 text-app-text-subtle">JPG, PNG ou WebP até 5MB cada.</span>
                </label>

                {imageError ? (
                  <div ref={imageErrorRef} className="mt-3 flex gap-2 rounded-2xl border border-state-danger-border bg-state-danger-bg p-3 text-sm text-state-danger-fg">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{imageError}</span>
                  </div>
                ) : null}

                {images.length ? (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={imageIds} strategy={rectSortingStrategy}>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {images.map((image, index) => (
                          <SortableImageCard key={image.id} image={image} index={index} onRemove={removeImage} />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <div className="mt-4 rounded-2xl bg-app-surface p-4 text-sm leading-6 text-app-text-muted">
                    Ainda não adicionou fotografias. Pode guardar o imóvel sem fotos, mas uma boa capa aumenta muito a confiança de quem se candidata.
                  </div>
                )}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold tracking-tight">Candidaturas</h2>
              <div className="mt-4 grid gap-4">
                <label className="grid gap-1.5 text-sm font-medium">
                  Como quer receber interessados?
                  <Controller
                    control={control}
                    name="applicationMode"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-11 w-full cursor-pointer rounded-2xl bg-app-surface px-4 py-0 text-sm">
                          <span className="min-w-0 flex-1 truncate text-left">{applicationModeSelectLabels[field.value]}</span>
                        </SelectTrigger>
                        <SelectContent
                          align="start"
                          alignItemWithTrigger={false}
                          collisionAvoidance={{ side: "shift", align: "shift", fallbackAxisSide: "none" }}
                          className="rounded-2xl"
                        >
                          <SelectItem value="both">Deixar o interessado escolher</SelectItem>
                          <SelectItem value="interest_first">Primeiro pedido de visita</SelectItem>
                          <SelectItem value="full_application">Candidatura completa</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </label>

                <div className="rounded-[1.75rem] border border-app-border bg-app-surface-muted/70 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Documentos a pedir</h3>
                      <p className="mt-1 text-sm leading-6 text-app-text-muted">
                        Escolha os documentos que quer mostrar na candidatura completa. Pode não pedir documentos nesta fase.
                      </p>
                    </div>
                    <Badge variant="outline" className="w-fit rounded-full bg-app-surface">
                      {selectedRequiredDocuments.length ? `${selectedRequiredDocuments.length} selecionado${selectedRequiredDocuments.length === 1 ? "" : "s"}` : "Nenhum"}
                    </Badge>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {APPLICATION_DOCUMENT_FIELDS.map((documentField) => {
                      const isSelected = selectedRequiredDocuments.includes(documentField.kind)

                      return (
                        <Button
                          key={documentField.kind}
                          type="button"
                          variant="outline"
                          aria-pressed={isSelected}
                          onClick={() => toggleRequiredDocument(documentField.kind)}
                          className={`h-auto w-full cursor-pointer items-start justify-between gap-3 whitespace-normal rounded-2xl bg-app-surface px-4 py-3 text-left transition ${
                            isSelected
                              ? "border-state-success-border text-foreground hover:border-state-success-border hover:bg-app-surface"
                              : "border-app-border text-app-text-muted hover:border-app-border-strong hover:bg-app-surface"
                          }`}
                        >
                          <span className="grid min-w-0 flex-1 gap-1">
                            <span className="break-words font-semibold leading-5">{documentField.label}</span>
                            <span className="break-words text-xs font-normal leading-5 text-app-text-subtle">{documentField.description}</span>
                          </span>
                          <span
                            className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition ${
                              isSelected
                                ? "border-state-success-icon bg-state-success-icon text-app-inverse"
                                : "border-app-border bg-app-surface-muted text-transparent"
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="size-3.5" />
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <label className="grid gap-1.5 text-sm font-medium">
                  Descrição
                  <Textarea className="min-h-32 rounded-2xl bg-app-surface px-4 py-3" placeholder="Descreva o imóvel, transportes, exposição solar, condições relevantes..." {...register("description")} />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Notas públicas / condições
                  <Textarea className="min-h-28 rounded-2xl bg-app-surface px-4 py-3" placeholder="Ex: caução, fiador, animais, duração mínima, documentos pedidos..." {...register("publicNotes")} />
                </label>
              </div>
            </section>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-app-border pt-5 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="h-11 cursor-pointer rounded-full bg-transparent px-5" onClick={() => router.push(APP_ROUTES.dashboard)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-11 cursor-pointer rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === "edit" ? "Guardar alterações" : "Publicar imóvel"}
            </Button>
          </div>
        </form>

        <PropertyPreview imageUrls={previewImages} values={previewValues} />
      </section>
    </main>
  )
}

function SortableImageCard({ image, index, onRemove }: { image: PropertyImageDraft; index: number; onRemove: (imageId: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  }

  return (
    <div ref={setNodeRef} style={style} className={`group relative overflow-hidden rounded-3xl border bg-app-surface shadow-sm transition ${isDragging ? "border-primary shadow-xl shadow-primary/15" : "border-app-surface"}`}>
      <div className="relative h-36 overflow-hidden bg-app-surface-subtle">
        <Image src={image.url} alt={image.altText ?? `Fotografia ${index + 1}`} fill sizes="(min-width: 1280px) 260px, (min-width: 640px) 50vw, 100vw" className="object-cover" unoptimized={isBlobUrl(image.url)} />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-app-overlay/60 to-transparent p-2">
          <button
            type="button"
            className="inline-flex cursor-grab items-center gap-1 rounded-full bg-app-surface/92 px-2.5 py-1 text-xs font-medium text-app-text-strong shadow-sm backdrop-blur active:cursor-grabbing"
            aria-label="Arrastar fotografia"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-3.5" />
            Mover
          </button>
          <button
            type="button"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-app-surface/92 text-app-text-strong shadow-sm backdrop-blur transition hover:bg-state-danger-bg hover:text-state-danger-icon"
            aria-label="Remover fotografia"
            onClick={() => onRemove(image.id)}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
        {index === 0 ? (
          <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
            <Star className="size-3.5 fill-current" />
            Capa
          </div>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs text-app-text-subtle">
        <span>#{index + 1}</span>
        {image.file ? <span>{formatImageSize(image.file.size)}</span> : <span>Guardada</span>}
      </div>
    </div>
  )
}

function PropertyPreview({ imageUrls, values }: { imageUrls: string[]; values: Partial<NewPropertyFormValues> }) {
  const title = values.title?.trim() || "O seu imóvel pronto para receber interessados"
  const typology = values.typology?.trim() || "T2"
  const locality = values.locality?.trim() || "Localidade"
  const municipality = values.municipality?.trim() || locality
  const rent = values.rentMonthly ? `${Number(values.rentMonthly).toLocaleString("pt-PT")} €` : "— €"
  const area = values.areaSqm ? `${values.areaSqm} m²` : "Área"
  const bedrooms = values.bedrooms || "2"
  const coverImage = imageUrls[0] ?? previewImage

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="overflow-hidden rounded-[2.25rem] border border-app-surface/80 bg-app-surface p-3 shadow-2xl shadow-app-shadow/8">
        <div className="relative overflow-hidden rounded-[1.8rem] bg-app-overlay text-app-inverse">
          <div className="relative h-72 overflow-hidden">
            <Image src={coverImage} alt="Preview da página pública do imóvel" fill priority sizes="430px" className="object-cover opacity-90" unoptimized={isBlobUrl(coverImage)} />
            <div className="absolute inset-0 bg-gradient-to-t from-app-overlay via-app-overlay/18 to-transparent" />
            <div className="absolute left-4 top-4 flex gap-2">
              <Badge className="rounded-full bg-app-surface/18 text-app-inverse backdrop-blur-md hover:bg-app-surface/18">Preview</Badge>
              <Badge className="rounded-full bg-primary text-primary-foreground hover:bg-primary">{imageUrls.length ? `${imageUrls.length} fotos` : "Sem fotos"}</Badge>
            </div>
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-sm font-medium text-app-inverse/68">Página pública</p>
              <h2 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">{title}</h2>
              <div className="mt-3 flex items-center gap-2 text-sm text-app-inverse/76">
                <MapPin className="size-4 text-primary" />
                {locality}, {municipality}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-4">
            <div className="rounded-2xl bg-app-surface/10 p-3">
              <p className="text-xs text-app-inverse/52">Renda</p>
              <p className="mt-1 font-semibold">{rent}/mês</p>
            </div>
            <div className="rounded-2xl bg-app-surface/10 p-3">
              <p className="text-xs text-app-inverse/52">Modo</p>
              <p className="mt-1 font-semibold">{applicationModeCopy(values.applicationMode)}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 p-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Tipologia", value: typology },
              { label: "Área", value: area },
              { label: "Quartos", value: bedrooms },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-app-surface-muted p-3 text-center">
                <p className="text-xs text-app-text-subtle">{item.label}</p>
                <p className="mt-1 font-semibold">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-app-border bg-app-surface p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Eye className="size-4 text-primary" />
              O que o candidato vê
            </div>
            <p className="mt-2 text-sm leading-6 text-app-text-muted">
              {values.description?.trim() || "A descrição que escrever aqui ajuda o candidato a perceber se a casa faz sentido antes de pedir visita ou enviar candidatura."}
            </p>
          </div>

          <div className="rounded-2xl bg-primary/8 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <FileText className="size-4" />
              Documentos e condições
            </div>
            <p className="mt-2 text-sm leading-6 text-app-text-muted">
              {values.publicNotes?.trim() || "As condições públicas aparecem na página para preparar melhor os interessados antes de enviarem dados ou documentos."}
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-app-overlay p-4 text-app-inverse">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-sm leading-6 text-app-inverse/72">
              Ao publicar, a página fica disponível para receber pedidos de visita e candidaturas. Pode editar ou arquivar o imóvel mais tarde no dashboard.
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
