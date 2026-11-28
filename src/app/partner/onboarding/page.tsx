import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { getPartnerProfile } from "@/lib/referral/db";
import { getPendingGooglePartner } from "@/lib/referral/google";
import { googleIdentity } from "@/lib/referral/session";
import { WelcomeIntro } from "./WelcomeIntro";
import { OnboardingForm } from "./OnboardingForm";

export default async function PartnerOnboardingPage() {
  const pending = await getPendingGooglePartner();
  if (!pending) redirect("/partner/login?google=expired");

  const profile = pending.partner ? await getPartnerProfile(pending.partner.id) : null;
  const identity = googleIdentity(pending.authUser)?.identity_data;
  const googleName = identity?.full_name ?? identity?.name;
  const name = typeof googleName === "string" && googleName.trim() ? googleName.trim().slice(0, 200) : pending.partner?.name ?? "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-[#04060a] dark:text-white">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <BrandLogo size="lg" showTagline={false} />
          <ThemeToggle />
        </div>
        <WelcomeIntro />
        <div id="partner-details" tabIndex={-1} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#070b14]">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">Complete your partner profile</h1>
            <p className="text-sm text-slate-600 dark:text-neutral-400">Tell us about your work and your goals. A short workspace tour comes next.</p>
          </div>
          <OnboardingForm
            name={name}
            email={pending.partner?.email ?? pending.email}
            phone={profile?.phone ?? ""}
            companyName={profile?.companyName ?? ""}
          />
        </div>
      </div>
    </main>
  );
}
