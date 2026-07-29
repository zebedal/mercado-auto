"use client";

import { useCallback, useEffect, useRef } from "react";
import { CircleHelp } from "lucide-react";
import { driver, type DriveStep, type Driver } from "driver.js";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ApplicationDetailTourProps = {
  className?: string;
  label?: string;
};

const tourSteps: DriveStep[] = [
  {
    element: '[data-tour="application-detail-header"]',
    popover: {
      title: "Estado do interessado",
      description:
        "Comece por confirmar quem é a pessoa, quando enviou o pedido e em que ponto está o processo.",
      side: "bottom",
      align: "start"
    }
  },
  {
    element: '[data-tour="application-detail-actions"]',
    popover: {
      title: "Ações disponíveis",
      description:
        "Este bloco ajuda-o a decidir o próximo passo sem perder contexto. A tour explica cada ação que estiver disponível neste momento.",
      side: "left",
      align: "start"
    }
  },
  {
    element: '[data-tour="application-action-ask-application"]',
    popover: {
      title: "Pedir candidatura",
      description:
        "Use quando a pessoa só pediu visita, mas quer convidá-la a enviar a candidatura completa com os dados e documentos necessários.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-missing-info"]',
    popover: {
      title: "Pedir informação em falta",
      description:
        "Abre um email já preparado com os campos ou documentos em falta. A candidatura fica marcada como informação pedida.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-revert-request"]',
    popover: {
      title: "Reverter pedido",
      description:
        "Se carregou por engano em pedir candidatura ou informação, esta ação volta a candidatura ao estado anterior.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-contacted"]',
    popover: {
      title: "Marcar contacto",
      description:
        "Use depois de contactar a pessoa por email ou telefone. Também pode desmarcar se tiver registado o contacto por engano.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-accept"]',
    popover: {
      title: "Selecionar",
      description:
        "Marca este interessado como selecionado. É útil quando decidiu avançar com esta candidatura.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-reject"]',
    popover: {
      title: "Recusar",
      description:
        "Marca a candidatura como recusada. A ação pede confirmação antes de alterar o estado.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-action-reopen"]',
    popover: {
      title: "Reabrir como novo",
      description:
        "Se recusou ou selecionou por engano, pode voltar a colocar este interessado como novo.",
      side: "left",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-detail-summary"]',
    popover: {
      title: "Resumo da candidatura",
      description:
        "Aqui encontra os principais detalhes do interessado: contacto, agregado, rendimento, situação profissional e entrada pretendida.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-detail-contact"]',
    popover: {
      title: "Contacto rápido",
      description:
        "Use estes dados para contactar o interessado por email ou telefone. Pode copiar rapidamente a informação e registar depois o contacto nas ações ou notas.",
      side: "top",
      align: "start"
    }
  },
  {
    element: '[data-tour="application-detail-documents"]',
    popover: {
      title: "Documentos",
      description:
        "Aqui vê o estado dos documentos enviados e o que ainda pode estar em falta, como IRS, recibos ou mapa de responsabilidades.",
      side: "top",
      align: "center"
    }
  },
  {
    element: '[data-tour="application-detail-notes"]',
    popover: {
      title: "Notas internas",
      description:
        "Use as notas para guardar contexto: chamadas, respostas por email, decisões ou documentos que chegaram mais tarde.",
      side: "left",
      align: "start"
    }
  },
  {
    element: '[data-tour="application-action-add-note"]',
    popover: {
      title: "Adicionar nota",
      description:
        "Guarde uma nova nota sempre que houver informação relevante fora da plataforma, como uma chamada ou resposta por email.",
      side: "left",
      align: "center"
    }
  }
]

export function ApplicationDetailTour({
  className,
  label = "Ver tour"
}: ApplicationDetailTourProps) {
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
