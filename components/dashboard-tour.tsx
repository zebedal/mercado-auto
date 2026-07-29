"use client";

import { useCallback, useEffect, useRef } from "react";
import { CircleHelp } from "lucide-react";
import { driver, type DriveStep, type Driver } from "driver.js";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const dashboardTourStorageKey = "casapronta.dashboard-tour.seen";

type DashboardTourProps = {
  autoStart?: boolean;
  className?: string;
  label?: string;
};

const tourSteps: DriveStep[] = [
  {
    element: '[data-tour="property-sidebar"]',
    popover: {
      title: "Os seus imóveis",
      description:
        "Esta coluna é o ponto de partida do dashboard. Escolha um imóvel para ver a página pública, o link, ações e interessados desse anúncio.",
      side: "right",
      align: "start"
    }
  },
  {
    element: '[data-tour="add-property"]',
    popover: {
      title: "Adicionar imóvel",
      description:
        "Sempre que quiser publicar outro anúncio, começa aqui. O plano ativo define quantos imóveis pode ter publicados.",
      side: "right",
      align: "center"
    }
  },
  {
    element: '[data-tour="public-page"]',
    popover: {
      title: "Página pública",
      description:
        "Abra a página que os interessados vão receber. É este link que pode partilhar em anúncios, redes sociais ou mensagens.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="edit-property"]',
    popover: {
      title: "Editar imóvel",
      description:
        "Use esta opção para alterar fotografias, preço, localização, condições ou os documentos pedidos aos candidatos.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="property-summary"]',
    popover: {
      title: "Resumo rápido",
      description:
        "Aqui vê os dados principais do imóvel e quantos interessados já chegaram através da página pública.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="public-link"]',
    popover: {
      title: "Link público",
      description:
        "Copie o link sempre que quiser partilhar o imóvel. Os pedidos e candidaturas ficam associados a este anúncio.",
      side: "top",
      align: "start"
    }
  },
  {
    element: '[data-tour="property-actions"]',
    popover: {
      title: "Ações do imóvel",
      description:
        "Pode arquivar, voltar a publicar ou apagar o imóvel. As ações destrutivas pedem confirmação antes de avançar.",
      side: "top",
      align: "end"
    }
  },
  {
    element: '[data-tour="applications-section"]',
    popover: {
      title: "Interessados",
      description:
        "Cada cartão representa uma pessoa interessada. Clique no cartão para ver detalhe, documentos, notas e ações.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-filters"]',
    popover: {
      title: "Filtros",
      description:
        "Quando houver muitos interessados, filtre por pesquisa, tipo, estado ou documentos para chegar mais depressa ao que interessa.",
      side: "left",
      align: "center"
    }
  }
]

export function DashboardTour({
  autoStart = false,
  className,
  label = "Ver tour"
}: DashboardTourProps) {
  const driverRef = useRef<Driver | null>(null);

  const startTour = useCallback(() => {
    driverRef.current?.destroy();

    const tour = driver({
      allowClose: true,
      doneBtnText: "Terminar",
      nextBtnText: "Seguinte",
      overlayClickBehavior: "close",
      popoverClass: "casapronta-driver-popover",
      prevBtnText: "Anterior",
      showButtons: ["next", "previous", "close"],
      showProgress: true,
      skipMissingElement: true,
      stagePadding: 8,
      stageRadius: 22,
      steps: tourSteps
    });

    driverRef.current = tour;
    tour.drive();
  }, []);

  useEffect(() => {
    return () => driverRef.current?.destroy();
  }, []);

  useEffect(() => {
    if (!autoStart) return;
    if (window.localStorage.getItem(dashboardTourStorageKey)) return;

    window.localStorage.setItem(dashboardTourStorageKey, "1");
    const timeout = window.setTimeout(startTour, 800);

    return () => window.clearTimeout(timeout);
  }, [autoStart, startTour]);

  return (
    <Button
      type="button"
      variant="outline"
      onClick={startTour}
      className={cn(
        "h-9 cursor-pointer rounded-full bg-app-surface px-3 text-app-text-strong hover:bg-app-surface-muted",
        className
      )}
    >
      <CircleHelp className="size-4" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
