"use client";

import { use, useState } from "react";
import Link from "next/link";
import { LayoutDashboard, BookOpen, ClipboardList, Wallet } from "lucide-react";
import { safePortalRedirect } from "@/lib/referral/redirect";

const stops = [
  { title: "Your dashboard", icon: LayoutDashboard, text: "Start here to see referrals awaiting review, approved pipeline, and your available commission balance.", preview: ["Pending review", "Approved pipeline", "Available balance"] },
  { title: "Catalogue & guide", icon: BookOpen, text: "Browse the services and software you can refer. Choose a service to start a client brief with the service already selected.", preview: ["Web experiences", "Custom software", "Integrations & care"] },
  { title: "My referrals", icon: ClipboardList, text: "Open a referral to compare your proposed terms with the approved terms, read feedback, and follow the deal.", preview: ["Pending review", "Changes requested", "Approved"] },
  { title: "Commissions & payouts", icon: Wallet, text: "Follow verified receipts, earned commission and recorded payouts. Update your payment details in Profile & Bank.", preview: ["Earned commission", "Available balance", "Payout history"] },
];

export default function PartnerTour({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = use(searchParams).next;
  const destination = safePortalRedirect(typeof next === "string" ? next : null, "partner");
  const [step, setStep] = useState(0);
  const { title, text, preview, icon: Icon } = stops[step];
  return (
    <main className="grid min-h-svh place-items-center px-4">
      <section className="w-full max-w-xl rounded-3xl bg-[#093b40] p-7 text-white sm:p-10">
        <p className="text-sm text-teal-200">Partner workspace tour · {step + 1} of {stops.length}</p>
        <div aria-live="polite" aria-atomic="true" key={title} className="partner-welcome">
          <Icon className="my-6 text-teal-200" size={36} />
          <h1>{title}</h1><p className="mt-3 leading-relaxed">{text}</p>
          <ul className="my-6 divide-y divide-teal-900/15 rounded-2xl bg-teal-50 px-5 text-teal-950">{preview.map(label => <li key={label} className="py-3">{label}</li>)}</ul>
        </div>
        <div className="flex flex-wrap gap-4">
          <button disabled={!step} onClick={() => setStep(step - 1)} className="rounded-full border px-5 py-2 disabled:opacity-40">Back</button>
          {step < stops.length - 1
            ? <button onClick={() => setStep(step + 1)} className="rounded-full bg-teal-200 px-5 py-2 font-semibold text-teal-950">Next</button>
            : <Link replace href={destination} className="rounded-full bg-teal-200 px-5 py-2 font-semibold text-teal-950">Open my partner portal</Link>}
        </div>
      </section>
    </main>
  );
}
