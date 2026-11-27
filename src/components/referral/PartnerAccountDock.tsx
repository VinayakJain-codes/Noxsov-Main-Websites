"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Coins,
  Copy,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  RefreshCw,
  User,
} from "lucide-react";
import { usePartnerSession } from "@/context/PartnerSessionContext";
import { PartnerAvatar } from "./PartnerAvatar";

function AnimatedNumber({
  value,
  prefix = "",
}: {
  value: number;
  prefix?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prefersReduced) {
      prevRef.current = value;
      return;
    }

    const from = prevRef.current;
    prevRef.current = value;
    const controls = animate(from, value, {
      duration: 0.48,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [prefersReduced, value]);

  const rendered = prefersReduced ? value : display;

  return (
    <span className="tabular-nums">
      {prefix}
      {rendered.toLocaleString("en-IN")}
    </span>
  );
}

const SPRING = {
  type: "spring" as const,
  stiffness: 450,
  damping: 32,
  mass: 0.78,
};

export function PartnerAccountDock() {
  const {
    partner,
    profile,
    summary,
    status,
    summaryLoading,
    signingOut,
    ensureSummary,
    signOut,
  } = usePartnerSession();

  const [open, setOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const popoverId = useId();
  const prefersReduced = useReducedMotion();

  const isAuthenticated = status === "authenticated" && partner?.role === "partner";
  const activeProfile = summary?.profile ?? profile;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      void ensureSummary();
    }
  };

  const handlePrefetch = () => {
    void ensureSummary();
  };

  const handleCopyPartnerCode = async () => {
    const code = activeProfile?.partnerCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const quickActions = [
    {
      href: "/partner/referrals/new",
      label: "Submit New Referral",
      caption: "Register a client opportunity",
      icon: PlusCircle,
      accent: true,
      badge: null as string | null,
    },
    {
      href: "/partner/referrals",
      label: "My Referrals",
      caption: "Track reviews & deal stages",
      icon: FileSpreadsheet,
      accent: false,
      badge: summary ? String(summary.totalReferrals) : null,
    },
    {
      href: "/partner/commissions",
      label: "Commissions & Payouts",
      caption:
        summary && summary.commissionPaid > 0
          ? `₹${summary.commissionPaid.toLocaleString("en-IN")} settled`
          : "Ledger & settlement status",
      icon: Coins,
      accent: false,
      badge: null,
    },
    {
      href: "/partner/profile",
      label: "Profile & Bank",
      caption: activeProfile?.companyName || "Partner & payout details",
      icon: User,
      accent: false,
      badge: activeProfile && !activeProfile.companyName ? "Setup" : null,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isAuthenticated && partner && (
          <motion.div
            ref={containerRef}
            key="partner-account-dock"
            initial={{ opacity: 0, scale: 0.92, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -4 }}
            transition={SPRING}
            className="relative flex items-center"
          >
            {/* Desktop Segmented Partner Capsule (placed inside the header gap next to Partner portal) */}
            <div
              className={`hidden lg:inline-flex items-center gap-1 rounded-full p-1 pl-1.5 border backdrop-blur-md transition-all duration-200 ${
                open
                  ? "border-teal-600/40 bg-white shadow-[0_6px_24px_-6px_rgba(13,74,73,0.22)] ring-2 ring-teal-500/15 dark:border-teal-400/45 dark:bg-[#0d1826] dark:shadow-[0_6px_24px_-6px_rgba(45,212,191,0.25)]"
                  : "border-teal-800/15 bg-white/95 shadow-[0_2px_10px_-3px_rgba(16,79,72,0.14),0_1px_2px_rgba(15,23,42,0.04)] hover:border-teal-600/35 hover:shadow-[0_4px_16px_-4px_rgba(16,79,72,0.2)] dark:border-teal-400/20 dark:bg-[#0d1826]/95 dark:shadow-[0_2px_14px_-4px_rgba(6,182,212,0.18)] dark:hover:border-teal-400/40"
              }`}
            >
              {/* Zone 1: Logged-in Partner Identity Trigger */}
              <button
                type="button"
                onClick={handleToggle}
                onMouseEnter={handlePrefetch}
                onFocus={handlePrefetch}
                aria-expanded={open}
                aria-controls={popoverId}
                aria-haspopup="dialog"
                aria-label={`Partner account menu for ${partner.name}`}
                className="group/id inline-flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-white/[0.06] focus-visible:outline-offset-2"
              >
                <span className="relative inline-flex shrink-0">
                  <PartnerAvatar
                    src={partner.avatarUrl}
                    name={partner.name}
                    size={24}
                    className="ring-1 ring-teal-700/15 dark:ring-teal-300/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 flex size-2.5 items-center justify-center"
                  >
                    {!prefersReduced && (
                      <motion.span
                        animate={{ scale: [1, 1.9], opacity: [0.6, 0] }}
                        transition={{
                          duration: 2.4,
                          repeat: Infinity,
                          ease: "easeOut",
                        }}
                        className="absolute inline-flex size-full rounded-full bg-emerald-400"
                      />
                    )}
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500 ring-[1.5px] ring-white dark:ring-[#0d1826]" />
                  </span>
                </span>

                <span className="max-w-[70px] min-[1140px]:max-w-[116px] 2xl:max-w-[144px] truncate text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white">
                  {partner.name}
                </span>

                <motion.span
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="text-slate-400 group-hover/id:text-slate-700 dark:text-neutral-400 dark:group-hover/id:text-white"
                >
                  <ChevronDown size={13} aria-hidden="true" />
                </motion.span>
              </button>

              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-slate-200 dark:bg-white/12"
              />

              {/* Zone 2: Direct 1-Click Dashboard Access */}
              <Link
                href="/partner/dashboard"
                aria-label="Open Partner Dashboard"
                title="Open Partner Dashboard"
                className="group/dash relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-[#093d42] px-2.5 min-[1160px]:px-3 py-1 text-[12.5px] font-semibold tracking-tight text-white shadow-xs transition-all duration-200 hover:bg-[#0e555b] active:scale-[0.97] dark:border dark:border-teal-400/25 dark:bg-teal-400/15 dark:text-teal-200 dark:hover:bg-teal-400/25 focus-visible:outline-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover/dash:translate-x-full"
                />
                <LayoutDashboard
                  size={13}
                  aria-hidden="true"
                  className="relative shrink-0 text-teal-200 dark:text-teal-300"
                />
                <span className="relative hidden min-[1160px]:inline">
                  Dashboard
                </span>
                <ArrowUpRight
                  size={12.5}
                  aria-hidden="true"
                  className="relative shrink-0 text-teal-200/90 transition-transform duration-200 group-hover/dash:translate-x-0.5 group-hover/dash:-translate-y-0.5 dark:text-teal-300"
                />
              </Link>
            </div>

            {/* Subtle Desktop Divider separating Partner Dock from Search/Cart/Theme tools */}
            <span
              aria-hidden="true"
              className="ml-2 hidden h-5 w-px bg-slate-200 dark:bg-white/10 xl:block"
            />

            {/* Mobile / Tablet Compact Partner Capsule */}
            <div className="inline-flex items-center gap-0.5 rounded-full border border-teal-800/15 bg-white p-0.5 pl-1 shadow-xs dark:border-teal-400/20 dark:bg-[#0d1826] lg:hidden">
              <button
                type="button"
                onClick={handleToggle}
                onFocus={handlePrefetch}
                aria-expanded={open}
                aria-controls={popoverId}
                aria-haspopup="dialog"
                aria-label={`Partner account menu for ${partner.name}`}
                className="inline-flex items-center gap-1 rounded-full py-0.5 pr-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.06]"
              >
                <span className="relative inline-flex shrink-0">
                  <PartnerAvatar
                    src={partner.avatarUrl}
                    name={partner.name}
                    size={22}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-[1.5px] ring-white dark:ring-[#0d1826]"
                  />
                </span>
                <span className="hidden max-w-[84px] truncate text-xs font-semibold text-slate-900 dark:text-white sm:inline">
                  {partner.name}
                </span>
                <motion.span
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="text-slate-500 dark:text-neutral-400"
                >
                  <ChevronDown size={12} aria-hidden="true" />
                </motion.span>
              </button>

              <span
                aria-hidden="true"
                className="h-3.5 w-px shrink-0 bg-slate-200 dark:bg-white/12"
              />

              <Link
                href="/partner/dashboard"
                aria-label="Open Partner Dashboard"
                title="Open Partner Dashboard"
                className="inline-flex h-6 items-center gap-1 rounded-full bg-[#093d42] px-2 text-xs font-semibold text-white transition-colors hover:bg-[#0e555b] dark:border dark:border-teal-400/25 dark:bg-teal-400/15 dark:text-teal-200 sm:px-2.5"
              >
                <LayoutDashboard size={12} aria-hidden="true" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            </div>

            {/* Animated Partner Command Popover */}
            <AnimatePresence>
              {open && (
                <motion.div
                  id={popoverId}
                  role="dialog"
                  aria-label="Partner account and dashboard shortcuts"
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -6 }}
                  transition={SPRING}
                  className="fixed inset-x-3 top-[74px] z-50 mx-auto max-w-[374px] origin-top overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.26),0_0_1px_rgba(15,23,42,0.1)] dark:border-white/12 dark:bg-[#0a131f] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] lg:absolute lg:inset-x-auto lg:right-0 lg:top-[calc(100%+12px)] lg:mx-0 lg:w-[374px] lg:origin-top-right"
                >
                  {/* 1. Sovereign Orbital Identity Header */}
                  <div className="relative overflow-hidden bg-[linear-gradient(125deg,#072732_0%,#0c434a_60%,#116366_100%)] p-4 text-white">
                    {/* Concentric Orbital Rings matching PartnerPanel signature */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 220"
                      className="pointer-events-none absolute -right-14 -top-16 size-48 text-teal-200/20"
                    >
                      {[38, 62, 86, 110].map((r) => (
                        <circle
                          key={r}
                          cx="110"
                          cy="110"
                          r={r}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeDasharray={r === 62 ? "4 6" : undefined}
                        />
                      ))}
                    </svg>

                    <div className="relative z-10 flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative shrink-0">
                          <PartnerAvatar
                            src={partner.avatarUrl}
                            name={partner.name}
                            size={44}
                            className="ring-2 ring-teal-200/35"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-400 ring-2 ring-[#09363d]"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="truncate text-[15px] font-semibold tracking-tight text-white">
                            {partner.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-teal-100/80">
                            {activeProfile?.companyName ? (
                              <>
                                <Building2
                                  size={12}
                                  aria-hidden="true"
                                  className="shrink-0 text-teal-200/80"
                                />
                                <span className="truncate">
                                  {activeProfile.companyName}
                                </span>
                              </>
                            ) : (
                              <span className="truncate">{partner.email}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-emerald-400"
                        />
                        Active
                      </span>
                    </div>

                    {/* Partner Code + Live Sync Bar */}
                    <div className="relative z-10 mt-3.5 flex items-center justify-between gap-2 border-t border-white/12 pt-3">
                      {activeProfile?.partnerCode ? (
                        <button
                          type="button"
                          onClick={handleCopyPartnerCode}
                          className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/25 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-teal-50 transition-colors hover:bg-white/20"
                          title="Copy partner code"
                        >
                          <span>{activeProfile.partnerCode}</span>
                          <AnimatePresence mode="wait" initial={false}>
                            {copiedCode ? (
                              <motion.span
                                key="copied"
                                initial={{ scale: 0.7, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.7, opacity: 0 }}
                                transition={{ duration: 0.14 }}
                                className="inline-flex items-center gap-1 text-emerald-300"
                              >
                                <Check size={11} aria-hidden="true" />
                                <span className="font-sans text-[10px] font-semibold">
                                  Copied
                                </span>
                              </motion.span>
                            ) : (
                              <motion.span
                                key="copy"
                                initial={{ scale: 0.7, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.7, opacity: 0 }}
                                transition={{ duration: 0.14 }}
                                className="text-teal-200/80"
                              >
                                <Copy size={11} aria-hidden="true" />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-teal-100/75">
                          NOXSOV Referral Partner
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => void ensureSummary(true)}
                        disabled={summaryLoading}
                        aria-label="Refresh partner metrics"
                        title="Refresh live metrics"
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-teal-100/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
                      >
                        <RefreshCw
                          size={11}
                          aria-hidden="true"
                          className={summaryLoading ? "animate-spin" : undefined}
                        />
                        <span>{summaryLoading ? "Syncing" : "Live"}</span>
                      </button>
                    </div>
                  </div>

                  {/* 2. Live Partner Telemetry Strip */}
                  <div className="border-b border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    {summaryLoading && !summary ? (
                      <div className="grid grid-cols-3 gap-2">
                        {[0, 1, 2].map((idx) => (
                          <div
                            key={idx}
                            className="h-[58px] animate-pulse rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-white/[0.06] dark:bg-white/[0.03]"
                          >
                            <div className="h-2 w-12 rounded bg-slate-200 dark:bg-white/10" />
                            <div className="mt-2.5 h-3.5 w-14 rounded bg-slate-200 dark:bg-white/10" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl border border-teal-500/25 bg-teal-500/[0.06] p-2.5 dark:border-teal-400/20 dark:bg-teal-400/[0.06]">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                            Available
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                            <AnimatedNumber
                              prefix="₹"
                              value={summary?.commissionAvailable ?? 0}
                            />
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/90 bg-white p-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                            Active Deals
                          </div>
                          <div className="mt-1 flex items-baseline gap-1 text-sm font-bold text-slate-900 dark:text-white">
                            <AnimatedNumber value={summary?.activeLeadsCount ?? 0} />
                            {summary && summary.pendingReviewCount > 0 && (
                              <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                +{summary.pendingReviewCount} rev
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/90 bg-white p-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                            Earned
                          </div>
                          <div className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            <AnimatedNumber
                              prefix="₹"
                              value={summary?.commissionEarned ?? 0}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Primary Direct Dashboard CTA + Quick Workspace Links */}
                  <div className="p-3 space-y-2.5">
                    <Link
                      href="/partner/dashboard"
                      onClick={() => setOpen(false)}
                      className="group/cta relative flex items-center justify-between overflow-hidden rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#2dd4bf] px-3.5 py-2.5 text-[#042c33] shadow-sm transition-all duration-200 hover:brightness-105 active:scale-[0.99]"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover/cta:translate-x-full"
                      />
                      <span className="relative flex items-center gap-3">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#042c33]/10">
                          <LayoutDashboard size={16} aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-[13.5px] font-bold leading-tight">
                            Open Partner Dashboard
                          </span>
                          <span className="block text-[11px] font-medium text-[#042c33]/75">
                            Pipeline, referrals & payouts
                          </span>
                        </span>
                      </span>
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="relative shrink-0 transition-transform duration-200 group-hover/cta:translate-x-1"
                      />
                    </Link>

                    <div
                      className="space-y-0.5 pt-0.5"
                      onMouseLeave={() => setHoveredAction(null)}
                    >
                      {quickActions.map((item, idx) => {
                        const Icon = item.icon;
                        const isHovered = hoveredAction === item.href;

                        return (
                          <motion.div
                            key={item.href}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.03 * idx,
                              duration: 0.2,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          >
                            <Link
                              href={item.href}
                              onClick={() => setOpen(false)}
                              onMouseEnter={() => setHoveredAction(item.href)}
                              onFocus={() => setHoveredAction(item.href)}
                              className="group/item relative flex items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors"
                            >
                              {isHovered && (
                                <motion.span
                                  layoutId="partner-popover-hover"
                                  transition={{
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 34,
                                  }}
                                  className="absolute inset-0 rounded-xl bg-slate-100/90 dark:bg-white/[0.06]"
                                />
                              )}

                              <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${
                                    item.accent
                                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
                                      : "border-slate-200/80 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300"
                                  }`}
                                >
                                  <Icon size={14} aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                                    {item.label}
                                  </span>
                                  <span className="block truncate text-[11px] text-slate-500 dark:text-neutral-400">
                                    {item.caption}
                                  </span>
                                </span>
                              </span>

                              <span className="relative z-10 flex shrink-0 items-center gap-1.5">
                                {item.badge && (
                                  <span
                                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                      item.badge === "Setup"
                                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                        : "bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-neutral-200"
                                    }`}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                                <ArrowRight
                                  size={13}
                                  aria-hidden="true"
                                  className="text-slate-400 transition-transform duration-150 group-hover/item:translate-x-0.5 group-hover/item:text-slate-700 dark:text-neutral-500 dark:group-hover/item:text-white"
                                />
                              </span>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Popover Footer */}
                  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-white/[0.07] dark:bg-black/25">
                    <span className="truncate text-[11px] text-slate-500 dark:text-neutral-400">
                      {partner.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      disabled={signingOut}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:text-neutral-300 dark:hover:text-rose-400"
                    >
                      <LogOut size={12.5} aria-hidden="true" />
                      <span>{signingOut ? "Signing out…" : "Sign out"}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
