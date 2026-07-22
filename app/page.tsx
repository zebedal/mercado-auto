import { FinalCtaSection } from "@/components/home/final-cta-section"
import { HeroSection } from "@/components/home/hero-section"
import { ProcessSection } from "@/components/home/process-section"
import { ProductSection } from "@/components/home/product-section"
import { ScrollProgress } from "@/components/home/scroll-progress"
import { SecuritySection } from "@/components/home/security-section"
import { SiteFooter } from "@/components/site-footer"

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fffdfa] text-foreground">
      <ScrollProgress />
      <HeroSection />
      <ProcessSection />
      <ProductSection />
      <SecuritySection />
      <FinalCtaSection />
      <SiteFooter />
    </main>
  )
}
