import { Metadata } from "next";
import Link from "next/link";
import { PartnerPanel } from "@/components/referral/PartnerPanel";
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
          <h2 id="partner-program" className="max-w-xl text-4xl font-medium tracking-tight sm:text-5xl">Know a business that could use NOXSOV?</h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-teal-50">Introduce a client to our team. As a referral partner, you can follow each deal from its first review through to your commission payout.</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/partner" className="rounded-full bg-teal-200 px-6 py-3 font-semibold text-teal-950 hover:bg-white">Explore the partner program</Link>
            <Link href="/contact" className="text-sm font-medium text-white underline decoration-teal-300 underline-offset-4">Ask about becoming a partner</Link>
          </div>
        </PartnerPanel>
      </section>
      <CategoryShowcase />
      <FeaturedProducts />
      <EcosystemPrinciples />
      <CtaBanner />
    </main>
  );
}
