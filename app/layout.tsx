import type { Metadata } from "next";
import "driver.js/dist/driver.css";
import "./globals.css";
import { ScrollToTopOnRouteChange } from "@/components/scroll-to-top-on-route-change";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: {
    default: "CasaPronta — Gestão de candidaturas para arrendamento",
    template: "%s | CasaPronta",
  },
  description:
    "Organize candidatos, pedidos de visita e documentos para arrendar casa. Uma plataforma simples para senhorios e pequenas agências gerirem candidaturas de arrendamento.",
  keywords: [
    "arrendar casa",
    "candidatura arrendamento",
    "gestão de arrendamento",
    "senhorios",
    "candidatos para arrendar",
    "pedidos de visita",
    "documentos para arrendar casa",
    "recibos de vencimento arrendamento",
    "contrato de trabalho arrendamento",
    "mapa de responsabilidades Banco de Portugal",
    "plataforma para senhorios",
    "imóveis para arrendar",
  ],
  openGraph: {
    title: "CasaPronta — Candidaturas de arrendamento organizadas",
    description:
      "Receba interessados, pedidos de visita e documentos por imóvel, sem perder candidatos em mensagens dispersas.",
    siteName: "CasaPronta",
    locale: "pt_PT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CasaPronta — Gestão de candidaturas para arrendamento",
    description:
      "Uma forma mais clara de receber candidatos, visitas e documentos para arrendar casa.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className="h-full antialiased">
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ScrollToTopOnRouteChange />
        {children}
      </body>
    </html>
  );
}
