"use client";

import { useState } from "react";

const format = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function CommissionExample() {
  const [receipt, setReceipt] = useState(20000);
  return (
    <section aria-label="Interactive commission example" className="relative rounded-3xl bg-[#e7fff5] p-6 text-[#07362f] shadow-2xl sm:p-8">
      <div className="flex items-center justify-between border-b border-teal-900/20 pb-4">
        <h2 className="text-sm font-semibold">Commission example</h2>
        <span className="text-xs font-mono">INR</span>
      </div>
      <p className="mt-6 text-sm">Illustrative earnings on a won referral</p>
      <output htmlFor="receipt" className="mt-1 block text-5xl font-semibold tracking-tight tabular-nums">{format.format(receipt / 10)}</output>
      <div className="mt-6 flex justify-between gap-3 text-sm"><span>Example approved rate</span><strong>10%</strong></div>
      <div className="mt-4 flex justify-between gap-3 text-sm"><label htmlFor="receipt">Verified client payment</label><strong>{format.format(receipt)}</strong></div>
      <input id="receipt" type="range" min="0" max="50000" step="1000" value={receipt} aria-valuetext={format.format(receipt)} onChange={e => setReceipt(Number(e.target.value))} className="mt-3 h-6 w-full cursor-pointer accent-teal-700" />
      <p className="mt-3 text-sm leading-relaxed">Adjust the payment to explore the example. Your rate depends on the terms approved for each deal.</p>
    </section>
  );
}
