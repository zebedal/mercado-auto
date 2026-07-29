"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  XCircle
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { ApplicationStatus, SubmissionType } from "@/lib/types";
import { cn } from "@/lib/utils";

type ApplicationNote = {
  id: string;
  createdAt: string;
  isLegacy?: boolean;
  text: string;
};

type ApplicationActionToast = {
  title: string;
  description: string;
};

type ApplicationDetailSection = "actions" | "notes";

type ApplicationDetailActionsProps = {
  applicantEmail: string;
  applicantName: string;
  applicationId: string;
  documentsStatus?: string | null;
  lastContactedAt?: string | null;
  missingInformation: string[];
  notes: ApplicationNote[];
  propertyTitle: string;
  sections?: ApplicationDetailSection[];
  status: ApplicationStatus;
  submissionType: SubmissionType;
};

type TargetStatus =
  | "new"
  | "reviewing"
  | "invited_to_apply"
  | "application_submitted"
  | "accepted"
  | "rejected";

type ConfirmableStatus = "accepted" | "rejected";

function buildMissingInformationCopy(items: string[]) {
  if (!items.length) return "alguma informação adicional";

  return items.map((item) => `- ${item}`).join("%0D%0A");
}

function buildMailtoHref({
  body,
  email,
  subject
}: {
  body: string;
  email: string;
  subject: string;
}) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${body}`;
}

function formatNoteDate(value: string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function ApplicationDetailActions({
  applicantEmail,
  applicantName,
  applicationId,
  documentsStatus,
  lastContactedAt,
  missingInformation,
  notes,
  propertyTitle,
  sections = ["actions", "notes"],
  status,
  submissionType
}: ApplicationDetailActionsProps) {
  const router = useRouter();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<ApplicationActionToast | null>(null);
  const [newNote, setNewNote] = useState("");
  const [pendingStatus, setPendingStatus] = useState<ConfirmableStatus | null>(
    null
  );
  const [noteError, setNoteError] = useState<string | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const enabledSections = new Set(sections);
  const canAskForApplication =
    submissionType === "interest" &&
    status !== "invited_to_apply" &&
    status !== "accepted" &&
    status !== "rejected";
  const hasMissingInformation = Boolean(
    missingInformation.length || documentsStatus?.startsWith("Falta")
  );
  const canAskForMissingInformation =
    hasMissingInformation &&
    status !== "invited_to_apply" &&
    status !== "accepted" &&
    status !== "rejected";
  const canRevertRequest = status === "invited_to_apply";
  const isRevertingApplicationRequest = submissionType === "interest";
  const revertedRequestStatus: TargetStatus =
    submissionType === "full_application" ? "application_submitted" : "new";
  const revertRequestLabel = isRevertingApplicationRequest
    ? "Reverter pedido de candidatura"
    : "Reverter pedido de informação";
  const canSelect = status !== "accepted" && status !== "rejected";
  const canReject = status !== "rejected" && status !== "accepted";
  const canReopen = status === "rejected" || status === "accepted";
  const isContacted = Boolean(lastContactedAt);

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const askForApplicationHref = useMemo(
    () =>
      buildMailtoHref({
        email: applicantEmail,
        subject: `Candidatura para ${propertyTitle}`,
        body: `Olá ${applicantName},%0D%0A%0D%0AObrigado pelo seu interesse no imóvel ${propertyTitle}.%0D%0A%0D%0APara avançarmos, envie por favor a candidatura completa com os dados e documentos pedidos.%0D%0A%0D%0AObrigado.`
      }),
    [applicantEmail, applicantName, propertyTitle]
  );

  const missingInfoHref = useMemo(
    () =>
      buildMailtoHref({
        email: applicantEmail,
        subject: `Informação em falta — ${propertyTitle}`,
        body: `Olá ${applicantName},%0D%0A%0D%0AObrigado pela informação enviada sobre o imóvel ${propertyTitle}.%0D%0A%0D%0APara conseguirmos avançar, falta-nos:%0D%0A${buildMissingInformationCopy(missingInformation)}%0D%0A%0D%0AObrigado.`
      }),
    [applicantEmail, applicantName, missingInformation, propertyTitle]
  );

  async function patchApplication(
    payload: Record<string, unknown>,
    busyKey: string
  ) {
    setActionError(null);
    setActionMessage(null);
    setBusyAction(busyKey);

    const response = await fetch(`/api/rental-applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => null);

    setBusyAction(null);

    if (!response.ok) {
      setActionError(
        result?.details
          ? `${result.error} Detalhe: ${result.details}`
          : (result?.error ?? "Não foi possível atualizar o interessado.")
      );
      return false;
    }

    router.refresh();
    return true;
  }

  async function updateStatus(nextStatus: TargetStatus) {
    await patchApplication({ status: nextStatus }, nextStatus);
  }

  function requestStatusUpdate(nextStatus: ConfirmableStatus) {
    setActionError(null);
    setActionMessage(null);
    setPendingStatus(nextStatus);
  }

  async function confirmStatusUpdate() {
    if (!pendingStatus) return;

    const nextStatus = pendingStatus;
    setPendingStatus(null);
    await updateStatus(nextStatus);
  }

  async function toggleContacted() {
    if (isContacted) {
      const saved = await patchApplication(
        { lastContactedAt: null },
        "contacted"
      );

      if (saved) {
        setActionMessage("Contacto desmarcado.");
      }

      return;
    }

    const nextStatus =
      status === "accepted" || status === "rejected" ? status : "reviewing";
    const saved = await patchApplication(
      { lastContactedAt: new Date().toISOString(), status: nextStatus },
      "contacted"
    );

    if (saved) {
      setActionMessage("Contacto registado.");
    }
  }

  async function openEmailAfterUpdate(
    href: string,
    payload: Record<string, unknown>,
    busyKey: string
  ) {
    const saved = await patchApplication(payload, busyKey);

    if (saved) {
      window.location.href = href;
    }
  }

  async function revertRequest() {
    const saved = await patchApplication(
      { status: revertedRequestStatus, lastContactedAt: null },
      "revert-request"
    );

    if (saved) {
      setToast({
        title: "Pedido revertido",
        description: isRevertingApplicationRequest
          ? "O pedido de candidatura foi anulado."
          : "O pedido de informação ao interessado foi anulado."
      });
    }
  }

  async function addNote() {
    const note = newNote.trim();

    if (!note) {
      setNoteError("Escreva uma nota antes de guardar.");
      return;
    }

    setNoteError(null);
    setBusyAction("note");

    const response = await fetch(`/api/rental-applications/${applicationId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note })
    });
    const result = await response.json().catch(() => null);

    setBusyAction(null);

    if (!response.ok) {
      setNoteError(
        result?.details
          ? `${result.error} Detalhe: ${result.details}`
          : (result?.error ?? "Não foi possível adicionar a nota.")
      );
      return;
    }

    setNewNote("");
    setToast({
      title: "Nota adicionada",
      description: "A nota ficou guardada neste interessado."
    });
    router.refresh();
  }

  async function deleteNote(note: ApplicationNote) {
    setNoteError(null);
    setDeletingNoteId(note.id);

    const response = note.isLegacy
      ? await fetch(`/api/rental-applications/${applicationId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ internalNotes: "" })
        })
      : await fetch(`/api/application-events/${note.id}`, { method: "DELETE" });
    const result = await response.json().catch(() => null);

    setDeletingNoteId(null);

    if (!response.ok) {
      setNoteError(
        result?.details
          ? `${result.error} Detalhe: ${result.details}`
          : (result?.error ?? "Não foi possível apagar a nota.")
      );
      return;
    }

    setToast({
      title: "Nota apagada",
      description: "A nota foi removida deste interessado."
    });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {toast ? (
        <div
          className="fixed left-1/2 top-5 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-3xl border border-state-success-border/70 bg-app-surface/94 p-4 text-sm shadow-2xl shadow-app-shadow/14 backdrop-blur-2xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-state-success-bg text-state-success-icon">
              <CheckCircle2 className="size-4" />
            </span>
            <div>
              <p className="font-semibold text-foreground">{toast.title}</p>
              <p className="mt-1 leading-5 text-app-text-muted">
                {toast.description}
              </p>
            </div>
          </div>
        </div>
      ) : null}
      <Dialog
        open={Boolean(pendingStatus)}
        onOpenChange={(open) => {
          if (!open && busyAction !== pendingStatus) setPendingStatus(null);
        }}
      >
        <DialogContent className="rounded-[2rem] border-app-border bg-app-surface p-5 shadow-2xl shadow-app-shadow/16 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl tracking-tight text-app-ink">
              {pendingStatus === "accepted"
                ? "Selecionar interessado?"
                : "Recusar interessado?"}
            </DialogTitle>
            <DialogDescription className="leading-6 text-app-text-muted">
              {pendingStatus === "accepted" ? (
                <>
                  <strong className="font-semibold text-app-ink">
                    {applicantName}
                  </strong>{" "}
                  será marcado como selecionado para{" "}
                  <strong className="font-semibold text-app-ink">
                    {propertyTitle}
                  </strong>
                  . Isto ainda não avisa automaticamente os restantes
                  interessados.
                </>
              ) : (
                <>
                  <strong className="font-semibold text-app-ink">
                    {applicantName}
                  </strong>{" "}
                  será marcado como recusado para{" "}
                  <strong className="font-semibold text-app-ink">
                    {propertyTitle}
                  </strong>
                  . Pode reabrir o interessado mais tarde se mudar de ideias.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {pendingStatus === "accepted" ? (
            <div className="rounded-3xl border border-app-border bg-app-surface-muted p-4 text-sm leading-6 text-app-text-muted">
              Quando integrarmos email transacional, este passo poderá abrir a
              opção de avisar os restantes interessados ou manter o processo em
              aberto.
            </div>
          ) : null}

          <DialogFooter className="-mx-5 -mb-5 rounded-b-[2rem] border-app-border bg-app-surface-muted/70 p-5">
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 cursor-pointer rounded-full px-5"
                />
              }
            >
              <XCircle className="size-4" />
              Cancelar
            </DialogClose>
            <Button
              type="button"
              onClick={confirmStatusUpdate}
              disabled={Boolean(pendingStatus && busyAction === pendingStatus)}
              className={cn(
                "h-11 cursor-pointer rounded-full px-5 text-app-inverse",
                pendingStatus === "rejected"
                  ? "bg-state-danger-icon hover:bg-state-danger-fg"
                  : "bg-primary hover:bg-primary/90"
              )}
            >
              {pendingStatus && busyAction === pendingStatus ? (
                <Loader2 className="size-4 animate-spin" />
              ) : pendingStatus === "rejected" ? (
                <XCircle className="size-4" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {pendingStatus === "accepted"
                ? "Confirmar seleção"
                : "Confirmar recusa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {enabledSections.has("actions") ? (
        <div data-tour="application-detail-actions" className="rounded-[2rem] border border-app-border bg-app-surface p-5 shadow-sm">
          <p className="text-sm font-semibold text-foreground">Ações</p>
          <p className="mt-1 text-sm leading-6 text-app-text-subtle">
            Gerir o próximo passo deste interessado: pedir informação, marcar como
            contactado, selecionar ou recusar.
          </p>

          {actionError ? (
            <p className="mt-4 rounded-2xl bg-state-danger-bg p-3 text-sm text-state-danger-fg">
              {actionError}
            </p>
          ) : null}
          {actionMessage ? (
            <p className="mt-4 rounded-2xl bg-state-success-bg p-3 text-sm text-state-success-fg">
              {actionMessage}
            </p>
          ) : null}

          <div className="mt-4 grid gap-2">
            {canAskForApplication ? (
              <Button
                type="button"
                data-tour="application-action-ask-application"
                onClick={() =>
                  openEmailAfterUpdate(
                    askForApplicationHref,
                    {
                      status: "invited_to_apply",
                      lastContactedAt: new Date().toISOString()
                    },
                    "ask-application"
                  )
                }
                disabled={busyAction === "ask-application"}
                className="h-11 cursor-pointer rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {busyAction === "ask-application" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                Pedir candidatura
              </Button>
            ) : null}

            {canAskForMissingInformation ? (
              <Button
                type="button"
                variant="outline"
                data-tour="application-action-missing-info"
                onClick={() =>
                  openEmailAfterUpdate(
                    missingInfoHref,
                    {
                      status: "invited_to_apply",
                      lastContactedAt: new Date().toISOString()
                    },
                    "missing-info"
                  )
                }
                disabled={busyAction === "missing-info"}
                className="h-11 cursor-pointer rounded-full bg-app-surface"
              >
                {busyAction === "missing-info" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                Pedir informação em falta
              </Button>
            ) : null}

            {canRevertRequest ? (
              <Button
                type="button"
                variant="outline"
                data-tour="application-action-revert-request"
                onClick={revertRequest}
                disabled={busyAction === "revert-request"}
                className="h-11 cursor-pointer rounded-full bg-app-surface"
              >
                {busyAction === "revert-request" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RotateCcw className="size-4" />
                )}
                {revertRequestLabel}
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              data-tour="application-action-contacted"
              onClick={toggleContacted}
              disabled={busyAction === "contacted"}
              className="h-11 cursor-pointer rounded-full bg-app-surface"
            >
              {busyAction === "contacted" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : isContacted ? (
                <RotateCcw className="size-4" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {isContacted ? "Desmarcar contacto" : "Marcar como contactado"}
            </Button>

            {canSelect ? (
              <Button
                type="button"
                variant="outline"
                data-tour="application-action-accept"
                onClick={() => requestStatusUpdate("accepted")}
                disabled={busyAction === "accepted"}
                className="h-11 cursor-pointer rounded-full bg-app-surface text-state-success-fg hover:bg-state-success-bg hover:text-state-success-fg"
              >
                {busyAction === "accepted" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                Selecionar
              </Button>
            ) : null}

            {canReject ? (
              <Button
                type="button"
                variant="outline"
                data-tour="application-action-reject"
                onClick={() => requestStatusUpdate("rejected")}
                disabled={busyAction === "rejected"}
                className="h-11 cursor-pointer rounded-full border-state-danger-border bg-app-surface text-state-danger-fg hover:bg-state-danger-bg hover:text-state-danger-fg"
              >
                {busyAction === "rejected" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <XCircle className="size-4" />
                )}
                Recusar
              </Button>
            ) : null}

            {canReopen ? (
              <Button
                type="button"
                variant="outline"
                data-tour="application-action-reopen"
                onClick={() => updateStatus("new")}
                disabled={busyAction === "new"}
                className="h-11 cursor-pointer rounded-full bg-app-surface"
              >
                {busyAction === "new" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RotateCcw className="size-4" />
                )}
                Reabrir como novo
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {enabledSections.has("notes") ? (
        <div data-tour="application-detail-notes" className="rounded-[2rem] border border-app-border bg-app-surface p-5 shadow-sm">
          <p className="text-sm font-semibold text-foreground">Notas</p>
          <p className="mt-1 text-sm leading-6 text-app-text-subtle">
            Registe contactos, decisões e informação recebida fora da
            plataforma. Cada nota fica anexada a este interessado.
          </p>
          {noteError ? (
            <p className="mt-4 rounded-2xl bg-state-danger-bg p-3 text-sm text-state-danger-fg">
              {noteError}
            </p>
          ) : null}
          <Textarea
            value={newNote}
            onChange={(event) => setNewNote(event.target.value)}
            placeholder="Ex: Pedi IRS em falta por email. Candidato disse que envia amanhã."
            className="mt-4 min-h-28 rounded-2xl border-app-border-strong bg-app-surface shadow-sm placeholder:text-app-text-subtle focus-visible:ring-primary/25"
            maxLength={2000}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-app-text-faint">{newNote.length}/2000</p>
            <Button
              type="button"
              data-tour="application-action-add-note"
              onClick={addNote}
              disabled={busyAction === "note"}
              className="h-10 cursor-pointer rounded-full bg-foreground px-4 text-app-inverse hover:bg-foreground/90"
            >
              {busyAction === "note" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Adicionar nota
            </Button>
          </div>

          <div className="mt-5 space-y-3">
            {notes.length ? (
              notes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-3xl border border-app-border bg-app-surface-muted px-4 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="pt-2 text-xs font-medium uppercase tracking-[0.18em] text-app-text-faint">
                      {formatNoteDate(note.createdAt)}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteNote(note)}
                      disabled={deletingNoteId === note.id}
                      aria-label="Apagar nota"
                      className="size-8 shrink-0 cursor-pointer rounded-full text-app-text-faint hover:bg-state-danger-bg hover:text-state-danger-fg"
                    >
                      {deletingNoteId === note.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-app-text-strong">
                    {note.text}
                  </p>
                </article>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-app-border bg-app-surface-muted px-4 py-5 text-sm leading-6 text-app-text-subtle">
                Ainda não existem notas para este interessado.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
