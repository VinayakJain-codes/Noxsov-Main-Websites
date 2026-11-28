"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Lock } from "lucide-react";
import { PartnerPanel } from "@/components/referral/PartnerPanel";
import { safePortalRedirect } from "@/lib/referral/redirect";

function googleSignInError(status?: string | string[]) {
  if (status === "inactive") return "This Google account can’t access the partner portal. Use a verified Google account or contact partner support.";
  if (status === "signup_disabled") return "New Google registrations are currently unavailable. Please contact partner support.";
  if (status === "expired") return "Your Google sign-in expired. Continue with Google again to finish your profile.";
  if (status === "failed") return "Google sign-in could not be completed. Please try again.";
  return "";
}

export default function PartnerLoginPage({ searchParams }: {
  searchParams: Promise<{ redirect?: string | string[]; google?: string | string[] }>;
}) {
  const router = useRouter();
  const params = use(searchParams);
  const redirectTarget = safePortalRedirect(typeof params.redirect === "string" ? params.redirect : null, "partner");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(googleSignInError(params.google));
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/referral/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, role: "partner" }),
      });

      const data = await res.json();
      if (data.success && data.authenticated) {
        router.replace(redirectTarget);
      } else {
        setErrorMsg(data.error || "Unable to sign in.");
      }
    } catch {
      setErrorMsg("Database authentication service unreachable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 text-slate-800 dark:bg-[#040b10] dark:text-neutral-200 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <BrandLogo size="lg" showTagline={false} />
          <ThemeToggle />
        </div>

        <div className="grid items-stretch gap-5 lg:grid-cols-[1.15fr_1fr]">
          <PartnerPanel>
            <p className="max-w-md text-4xl font-medium leading-[1.06] tracking-tight sm:text-6xl">From introduction to payout.</p>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-teal-50">Submit your client’s brief, follow the team’s review, and see what you’ve earned as payments come in.</p>
            <Link href="/partner" className="mt-8 inline-block text-sm text-white underline decoration-teal-300 underline-offset-4">Explore the partner program</Link>
          </PartnerPanel>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0b161e] sm:p-10 space-y-6">
          <h1 className="tracking-tight text-slate-900 dark:text-white">Partner sign-in</h1>
          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form action="/api/referral/session/google" method="post">
            <input type="hidden" name="redirect" value={redirectTarget} />
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12]"
            >
              <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4.5 shrink-0">
                <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.67-.35-3.93H24v7.44h10.98a9.4 9.4 0 0 1-4.07 6.17v5.13h6.6c3.86-3.55 6.1-8.78 6.1-14.81Z" />
                <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.51-4.73l-6.6-5.13c-1.83 1.23-4.17 1.96-6.91 1.96-5.32 0-9.83-3.59-11.44-8.42H5.75v5.29A20 20 0 0 0 24 44Z" />
                <path fill="#FBBC05" d="M12.56 27.68a12 12 0 0 1 0-7.36v-5.29H5.75a20 20 0 0 0 0 17.94l6.81-5.29Z" />
                <path fill="#EA4335" d="M24 11.9c2.99 0 5.68 1.03 7.8 3.05l5.85-5.85A19.21 19.21 0 0 0 24 4 20 20 0 0 0 5.75 15.03l6.81 5.29C14.17 15.49 18.68 11.9 24 11.9Z" />
              </svg>
              Continue with Google
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-neutral-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            or sign in with email
            <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label htmlFor="partner-email" className="block text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-1.5">
                Registered Partner Email
              </label>
              <input
                type="email"
                id="partner-email"
                autoComplete="username"
                required
                placeholder="partner@youragency.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 text-sm rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="partner-password" className="block text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                id="partner-password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 text-sm rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-black bg-cyan-400 hover:bg-cyan-300 shadow-sm  transition-all font-mono"
            >
              <span>{loading ? "Authenticating..." : "Sign In to Partner Portal"}</span>
            </button>
          </form>

          <p className="text-xs text-slate-600 dark:text-neutral-400">New to the program? Continue with Google to create your partner account.</p>

          <div className="pt-2 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono">
            <Link
              href="/"
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
            >
              ← Main Website
            </Link>

            <Link
              href="/admin/login"
              className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Console →</span>
            </Link>
          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
