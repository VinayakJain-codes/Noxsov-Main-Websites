"use client";

import { useEffect } from "react";

export function WelcomeIntro() {
  useEffect(() => {
    const form = document.getElementById("partner-details");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      if (document.activeElement !== document.body) return;
      form?.focus({ preventScroll: true });
      form?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    }, reduced ? 0 : 1600);
    const cancel = () => window.clearTimeout(timer);
    for (const event of ["pointerdown", "wheel", "keydown"]) window.addEventListener(event, cancel, { once: true });
    return () => {
      cancel();
      for (const event of ["pointerdown", "wheel", "keydown"]) window.removeEventListener(event, cancel);
    };
  }, []);

  return (
    <section className="partner-welcome flex min-h-[65svh] flex-col justify-center rounded-3xl bg-[#093b40] p-8 text-white">
      <p className="text-sm font-medium text-teal-200">NOXSOV Partner Portal</p>
      <h2 className="mt-4 text-4xl font-semibold tracking-tight">Welcome aboard.</h2>
      <p className="mt-4 text-teal-50">First, tell us about your organisation. Then we’ll show you where to introduce clients and follow your earnings.</p>
      <a href="#partner-details" className="mt-6 self-start rounded-full bg-teal-200 px-5 py-2.5 font-semibold text-teal-950">Go to my details</a>
    </section>
  );
}
