import {
  Building2,
  ClipboardList,
  FileText,
  FolderCheck,
  Share2,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react"

export const heroSteps = [
  {
    icon: Building2,
    title: "Publique o imóvel",
    text: "Crie uma página clara com fotografias, condições e o tipo de candidatura que quer receber.",
  },
  {
    icon: Share2,
    title: "Partilhe o link",
    text: "Use o link no Idealista, OLX, Facebook, WhatsApp ou diretamente com candidatos.",
  },
  {
    icon: ClipboardList,
    title: "Receba tudo organizado",
    text: "Pedidos de visita, candidaturas e documentos ficam separados por imóvel e por estado.",
  },
]

export const processTimeline = [
  {
    icon: Building2,
    eyebrow: "01",
    title: "Cria a página do imóvel",
    text: "Fotografias, preço, condições e regras ficam num link público com aspeto cuidado.",
  },
  {
    icon: Share2,
    eyebrow: "02",
    title: "Partilha onde já recebe contactos",
    text: "Pode usar o link no OLX, Idealista, Facebook, WhatsApp ou numa conversa direta.",
  },
  {
    icon: FileText,
    eyebrow: "03",
    title: "O interessado escolhe como avançar",
    text: "Pede uma visita primeiro ou envia logo uma candidatura completa com documentos.",
  },
  {
    icon: UserRoundCheck,
    eyebrow: "04",
    title: "Decide com tudo organizado",
    text: "Pedidos, visitas, candidaturas e estados ficam separados por imóvel no dashboard.",
  },
]

export const processTimelineImages = [
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=82",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=82",
  "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=82",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=900&q=82",
]

export const productHighlights = [
  "Filtra quem quer só visitar e quem já quer avançar",
  "Agrupa documentos, rendimento e notas por candidato",
  "Mostra o estado de cada interessado sem abrir conversas antigas",
  "Ajuda a comparar candidaturas antes de marcar próximas visitas",
]

export const candidateRows = [
  {
    name: "Mariana Costa",
    status: "Pronta a analisar",
    type: "Candidatura completa",
    income: "2.850 €/mês",
    documents: "3 documentos",
    signal: "Contrato + recibos enviados",
  },
  {
    name: "Rui Fernandes",
    status: "Pediu visita",
    type: "Pedido de visita",
    income: "Por confirmar",
    documents: "Sem documentos",
    signal: "Disponível sábado de manhã",
  },
  {
    name: "Inês Matos",
    status: "Em análise",
    type: "Candidatura completa",
    income: "3.200 €/mês",
    documents: "4 documentos",
    signal: "Inclui fiador",
  },
]

export const trustItems = [
  {
    icon: FileText,
    title: "Para quem se candidata",
    text: "Sabe exatamente para que está a enviar documentos e evita partilhar ficheiros soltos em várias conversas.",
  },
  {
    icon: FolderCheck,
    title: "Para o proprietário",
    text: "Recebe recibos, contratos e comprovativos no mesmo lugar, organizados por imóvel e por candidato.",
  },
  {
    icon: ShieldCheck,
    title: "Para o processo",
    text: "Menos PDFs espalhados por WhatsApp, email e mensagens antigas. Mais contexto para decidir com cuidado.",
  },
]
