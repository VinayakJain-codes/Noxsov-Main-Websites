import Link from "next/link";
import { redirect } from "next/navigation";
import { Layers, SlidersHorizontal, ReceiptText } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { CommissionExample } from "@/components/referral/CommissionExample";
import { PartnerGuideContent } from "@/components/referral/PartnerGuideContent";
import { getServerSession } from "@/lib/referral/session";

export const metadata = {
  title: "Referral Partner Program | NOXSOV",
  description: "Explore software and web services you can refer, see how partner commissions work, and review program conditions before signing in.",
};

const benefits = [
  { icon: Layers, title: "Find a fit for your client", text: "Refer an existing product, select a web service, or describe a custom project in your own words." },
  { icon: SlidersHorizontal, title: "Propose your own terms", text: "Suggest a client quote and a fixed or percentage commission. See the team’s approved figures alongside your proposal." },
  { icon: ReceiptText, title: "Follow every payment", text: "Track each referral from review to close. See earned commission, outstanding balances and recorded payouts in one place." },
];

export default async function PartnerProgram() {
  if ((await getServerSession())?.role === "partner") redirect("/partner/dashboard");
  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-[#06101a] dark:text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8"><BrandLogo /><ThemeToggle /></header>
      <main className="mx-auto max-w-6xl space-y-12 px-4 sm:px-8">
        <section className="partner-program-cover grid items-center gap-10 overflow-hidden rounded-3xl p-6 text-white sm:p-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="mb-5 text-sm font-semibold tracking-wide text-teal-200">NOXSOV Referral Partner Program</p>
            <h1 className="partner-program-title">Introduce a client.<br /><span className="text-teal-200">Share in the win.</span></h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-200">Know a business looking for software? Bring their brief to NOXSOV and earn commission when your approved referral becomes a paying client.</p>
            <form id="join-with-google" action="/api/referral/session/google" method="post" className="mt-8">
              <input type="hidden" name="redirect" value="/partner/dashboard" />
              <button type="submit" className="rounded-full bg-white px-6 py-3 font-semibold text-slate-900 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-200">Continue with Google</button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a href="#services" className="font-medium underline underline-offset-4">Explore the catalogue</a>
              <a href="#conditions" className="font-medium underline underline-offset-4">Read partner conditions</a>
            </div>
          </div>
          <CommissionExample />
        </section>
        <section aria-label="Partner benefits" className="grid gap-6 border-b border-slate-300 pb-10 sm:grid-cols-3 dark:border-white/15">
          {benefits.map(({icon: Icon, title, text}) => (
            <div key={title}>
              <Icon size={24} aria-hidden="true" className="mb-4 text-teal-700 dark:text-teal-300" />
              <h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
            </div>
          ))}
        </section>
        <PartnerGuideContent publicView />
        <section className="rounded-3xl bg-[#092f36] p-7 text-white sm:p-12">
          <h2 className="text-3xl font-semibold tracking-tight">Ready to bring your first referral?</h2>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link href="/partner/login" className="underline underline-offset-4">Use email and password</Link>
            <a href="#join-with-google" className="underline underline-offset-4">Join with Google</a>
          </div>
        </section>
      </main>
    </div>
  );
}
