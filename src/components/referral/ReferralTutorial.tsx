"use client";

import { useState } from "react";
import Link from "next/link";

const steps = [
  ["Choose a service", "A retailer needs online ordering. Choose Online stores & portals in the catalogue to open a referral with that service selected. For work outside the catalogue, select Custom Enterprise Project and describe its scope."],
  ["Introduce the client", "Enter the contact person’s name, phone and email. Add the company, timeline and a brief explaining what the customer needs. Check the contact details if a duplicate warning appears."],
  ["Propose terms", "For example, enter a ₹50,000 quote and a 10% commission. The form previews ₹5,000. Submit for review, then open My Referrals to see the team’s decision or respond to requested changes."],
  ["Follow the payment", "Suppose the team approves those terms and the deal is won. A verified ₹20,000 customer payment earns ₹2,000. Open Commissions & Payouts to see earned commission, the unpaid balance and recorded payouts."],
];

export function ReferralTutorial({ publicView = false }: { publicView?: boolean }) {
  const [step, setStep] = useState(0);
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
      <div className="grid grid-cols-2 sm:grid-cols-4" aria-label="Tutorial steps">
        {steps.map(([title], index) => (
          <button type="button" key={title} aria-pressed={step === index} onClick={() => setStep(index)}
            className={`border-b-2 p-3 text-left text-sm transition-colors sm:p-4 ${step === index ? "border-cyan-500 bg-cyan-50 font-semibold text-cyan-900 dark:bg-cyan-950 dark:text-cyan-100" : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
            {index + 1}. {title}
          </button>
        ))}
      </div>
      <div className="p-6 sm:p-8">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-sm text-slate-500 dark:text-slate-400">Step {step + 1} of {steps.length}</p>
          <h3 className="mt-2 text-2xl font-semibold">{steps[step][0]}</h3>
          <p className="mt-3 max-w-3xl leading-relaxed">{steps[step][1]}</p>
        </div>
        <div className="mt-6 flex items-center gap-4 text-sm font-semibold">
          <button type="button" disabled={step === 0} className="rounded-lg border px-4 py-2 disabled:opacity-40" onClick={() => setStep(step - 1)}>Previous</button>
          {step < steps.length - 1
            ? <button type="button" className="rounded-lg bg-cyan-300 px-4 py-2 text-slate-950 hover:bg-cyan-200" onClick={() => setStep(step + 1)}>Next step</button>
            : <Link className="rounded-lg bg-cyan-300 px-4 py-2 text-slate-950" href={publicView ? "#conditions" : "/partner/referrals/new"}>{publicView ? "Review partner conditions" : "Start a referral"}</Link>}
        </div>
      </div>
    </div>
  );
}
