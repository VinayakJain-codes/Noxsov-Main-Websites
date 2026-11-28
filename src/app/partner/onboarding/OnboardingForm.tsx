"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const inputClass = "w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2.5 text-sm focus:outline-none focus:border-cyan-500 dark:border-white/15";

export function OnboardingForm({ name, email, phone, companyName }: {
  name: string;
  email: string;
  phone: string;
  companyName: string;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/referral/session/google/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          companyName: form.get("companyName"),
          professionalRole: form.get("professionalRole"),
          expectations: form.get("expectations"),
          consent: form.has("consent"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Unable to save your profile. Please try again.");
        return;
      }
      window.location.replace(result.redirect);
    } catch {
      setError("Unable to save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Full name</span>
        <input name="name" autoComplete="name" defaultValue={name} maxLength={200} required className={inputClass} />
      </label>
      <div className="space-y-1 text-sm">
        <div className="font-medium">Partner email</div>
        <div className="break-all text-slate-600 dark:text-neutral-400">{email}</div>
      </div>
      <label className="block space-y-1 text-sm font-medium">
        <span>Phone number</span>
        <input name="phone" type="tel" autoComplete="tel" defaultValue={phone} maxLength={40} required className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Organisation / College name</span>
        <input name="companyName" autoComplete="organization" defaultValue={companyName} maxLength={200} required aria-describedby="partner-organisation-help" className={inputClass} />
        <span id="partner-organisation-help" className="block text-xs font-normal text-slate-600 dark:text-neutral-400">If you’re a college student, enter your college name. If you work on your own, enter Independent.</span>
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Your role or profession</span>
        <input name="professionalRole" autoComplete="organization-title" placeholder="e.g. College student or consultant" required maxLength={120} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>What do you hope to achieve as a partner?</span>
        <textarea name="expectations" placeholder="Tell us about the clients you work with and your partnership goals." required rows={3} maxLength={1500} className={inputClass} />
      </label>
      <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-white/[0.05] dark:text-neutral-300">
        <input id="partner-portal-consent" name="consent" type="checkbox" required className="mt-1 size-4 shrink-0 accent-cyan-500" />
        <div className="space-y-1.5 leading-relaxed">
          <label htmlFor="partner-portal-consent">I agree to the Terms of Service and consent to NOXSOV using my contact details and Google profile photo to operate my partner account, as described in the Privacy Policy.</label>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-medium">
            <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-cyan-700 underline dark:text-cyan-300">Terms of Service</Link>
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-cyan-700 underline dark:text-cyan-300">Privacy Policy</Link>
          </div>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{error}</p>}
      <button type="submit" disabled={saving} className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50">
        {saving ? "Saving…" : "Save and start the tour"}
      </button>
      <Link href="/partner/login" className="block text-center text-sm text-slate-600 underline dark:text-neutral-400">Return to sign-in</Link>
    </form>
  );
}
