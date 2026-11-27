"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Building2, Coins, LayoutDashboard, PlusCircle } from "lucide-react";
import { usePartnerSession } from "@/context/PartnerSessionContext";
import { PartnerAvatar } from "./PartnerAvatar";

export function HomePartnerSpotlight() {
  const { partner, profile, summary, status, summaryLoading, ensureSummary } =
    usePartnerSession();

  const isPartner = status === "authenticated" && partner?.role === "partner";
  const activeProfile = summary?.profile ?? profile;

  useEffect(() => {
    if (isPartner) {
      void ensureSummary();
    }
  }, [ensureSummary, isPartner]);

  const firstName = partner?.name?.trim().split(/\s+/)[0] || "Partner";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" initial={false}>
        {isPartner && partner ? (
          <motion.div
            key="partner-spotlight-authenticated"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]"
          >
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 py-1 pl-1.5 pr-3.5 backdrop-blur-sm">
                  <span className="relative inline-flex shrink-0">
                    <PartnerAvatar
                      src={partner.avatarUrl}
                      name={partner.name}
                      size={26}
                      className="ring-1 ring-teal-200/40"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-400 ring-2 ring-[#0b3e44]"
                    />
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {partner.name}
                  </span>
                  {activeProfile?.companyName && (
                    <span className="hidden items-center gap-1 border-l border-white/20 pl-2.5 text-xs text-teal-100/80 sm:inline-flex">
                      <Building2 size={11} aria-hidden="true" />
                      {activeProfile.companyName}
                    </span>
                  )}
                </div>

                {activeProfile?.partnerCode && (
                  <span className="rounded-full border border-teal-200/25 bg-teal-300/10 px-3 py-1 font-mono text-xs font-medium text-teal-100">
                    {activeProfile.partnerCode}
                  </span>
                )}
              </div>

              <h2
                id="partner-program"
                className="max-w-xl text-4xl font-medium tracking-tight sm:text-5xl"
              >
                Welcome back, {firstName}.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-teal-50/90">
                Your partner workspace is active. Jump directly into your dashboard to track client reviews, approved commercial terms, and commission payouts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/partner/dashboard"
                  className="group inline-flex items-center gap-2 rounded-full bg-teal-200 px-6 py-3 text-sm font-semibold text-teal-950 transition-all hover:bg-white active:scale-[0.98]"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  <span>Open Partner Dashboard</span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>

                <Link
                  href="/partner/referrals/new"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <PlusCircle size={15} aria-hidden="true" />
                  <span>Submit New Referral</span>
                </Link>

                <Link
                  href="/partner/commissions"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-100 underline decoration-teal-300/60 underline-offset-4 transition-colors hover:text-white"
                >
                  <Coins size={14} aria-hidden="true" />
                  <span>Commissions</span>
                </Link>
              </div>
            </div>

            {/* Live Partner Telemetry Card */}
            <div className="rounded-2xl border border-white/15 bg-black/20 p-5 backdrop-blur-md sm:p-6">
              <div className="mb-4 flex items-center justify-between text-xs font-medium text-teal-100/80">
                <span>Live Partner Snapshot</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
                  Synced
                </span>
              </div>

              {summaryLoading && !summary ? (
                <div className="grid grid-cols-2 gap-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-[74px] animate-pulse rounded-xl border border-white/10 bg-white/5 p-3.5"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-teal-200/25 bg-teal-300/10 p-3.5">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-teal-100/80">
                      Available
                    </div>
                    <div className="mt-1.5 text-xl font-bold tabular-nums text-white">
                      ₹{(summary?.commissionAvailable ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-white/5 p-3.5">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-teal-100/75">
                      Earned
                    </div>
                    <div className="mt-1.5 text-xl font-bold tabular-nums text-emerald-300">
                      ₹{(summary?.commissionEarned ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-white/5 p-3.5">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-teal-100/75">
                      Active Pipeline
                    </div>
                    <div className="mt-1.5 text-lg font-semibold tabular-nums text-white">
                      ₹{(summary?.totalApprovedPipeline ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-white/5 p-3.5">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-teal-100/75">
                      Referrals
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2 text-lg font-semibold tabular-nums text-white">
                      <span>{summary?.totalReferrals ?? 0}</span>
                      {summary && summary.activeLeadsCount > 0 && (
                        <span className="text-xs font-normal text-teal-200/80">
                          {summary.activeLeadsCount} active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="partner-spotlight-public"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <h2
              id="partner-program"
              className="max-w-xl text-4xl font-medium tracking-tight sm:text-5xl"
            >
              Know a business that could use NOXSOV?
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-teal-50">
              Introduce a client to our team. As a referral partner, you can follow each deal from its first review through to your commission payout.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/partner"
                className="rounded-full bg-teal-200 px-6 py-3 font-semibold text-teal-950 hover:bg-white"
              >
                Explore the partner program
              </Link>
              <Link
                href="/contact"
                className="text-sm font-medium text-white underline decoration-teal-300 underline-offset-4"
              >
                Ask about becoming a partner
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
