import { PartnerGuideContent } from "@/components/referral/PartnerGuideContent";
import { PartnerHeader } from "@/components/referral/PartnerHeader";
export const metadata = { title: "Service catalogue & partner guide | NOXSOV" };

export default function PartnerGuide() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#06101a] dark:text-slate-100">
      <PartnerHeader />
      <main className="mx-auto max-w-6xl space-y-10 px-4 sm:px-8">
        <section className="rounded-3xl bg-[#09283e] p-6 text-white sm:p-10">
          <h1>Service catalogue & partner guide</h1>
          <p className="mt-3 max-w-xl leading-relaxed text-slate-200">Find a service for your client, practise a referral, or check how an approved deal becomes a payout.</p>
          <nav aria-label="Guide sections" className="mt-6 flex flex-wrap gap-3">
            {[["services", "Browse services"], ["tutorial", "Take the tutorial"], ["conditions", "Partner conditions"]].map(([id, label]) => (
              <a className="rounded-full border border-cyan-200/40 px-4 py-2 text-sm font-medium hover:bg-white/10" key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>
        </section>
        <PartnerGuideContent />
      </main>
    </div>
  );
}
