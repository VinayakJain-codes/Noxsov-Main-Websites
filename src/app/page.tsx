import { Metadata } from "next";
import { PartnerPanel } from "@/components/referral/PartnerPanel";
import { HomePartnerSpotlight } from "@/components/referral/HomePartnerSpotlight";
import { Hero } from "@/components/home/Hero";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { EcosystemPrinciples } from "@/components/home/EcosystemPrinciples";
import { CtaBanner } from "@/components/home/CtaBanner";

export const metadata: Metadata = {
  title: "NOXSOV — The Sovereign Enterprise Software Ecosystem",
  description:
    "Engineering autonomous, mathematically rigorous, and sovereign software ecosystems across Security Solutions, Finance, and IT Solutions. Built for mission-critical operations.",
  keywords: [
    "NOXSOV",
    "Kryptik",
    "Rakshak",
    "NOXSOV Events",
    "HI Events",
    "Tax Incubator",
    "Sovereign Cybersecurity",
    "Enterprise ERP",
    "Campus ERP",
  ],
};

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <section aria-labelledby="partner-program" className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
        <PartnerPanel>
          <HomePartnerSpotlight />
        </PartnerPanel>
      </section>
      <CategoryShowcase />
      <FeaturedProducts />
      <EcosystemPrinciples />
      <CtaBanner />
    </main>
  );
}
