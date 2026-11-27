"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { PRODUCTS } from "@/data/products";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePartnerSession } from "@/context/PartnerSessionContext";
import { ArrowRight, LayoutDashboard } from "lucide-react";

export function Hero() {
  const [selected, setSelected] = useState(PRODUCTS[0].slug);
  const { partner, status } = usePartnerSession();
  const isPartner = status === "authenticated" && partner?.role === "partner";
  const product = PRODUCTS.find((item) => item.slug === selected) ?? PRODUCTS[0];

  return (
    <section className="site-hero">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="hero-intro">
          <div>
            <p className="mb-6 text-sm font-medium text-cyan-700 dark:text-cyan-400">Security. Finance. Enterprise IT.</p>
            <h1 className="hero-heading">Software for the<br className="hidden lg:block" /> way you operate.<br /><span>Built to be yours.</span></h1>
          </div>
          <div className="max-w-md space-y-7">
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">Run your operations with NOXSOV. Explore specialised software for security teams, finance, events, and enterprise IT—with control over your deployment and data.</p>
            <div className="flex flex-wrap gap-3">
              <Link id="hero-store-btn" href="/store" className="primary-action">Explore software <ArrowRight size={17} /></Link>
              <MotionConfig reducedMotion="user">
                <AnimatePresence mode="wait" initial={false}>
                  {isPartner && partner ? (
                    <motion.div
                      key="hero-partner-dashboard"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href="/partner/dashboard"
                        className="group inline-flex items-center gap-2 rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 dark:bg-teal-200 dark:text-teal-950 dark:hover:bg-teal-100"
                      >
                        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-400 dark:bg-emerald-600" />
                        <LayoutDashboard size={15} aria-hidden="true" />
                        <span>Partner dashboard</span>
                        <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="hero-partner-join"
                      initial={false}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                    >
                      <Link
                        href="/partner"
                        className="inline-flex items-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 dark:bg-teal-200 dark:text-teal-950"
                      >
                        Become a referral partner
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </MotionConfig>
            </div>
          </div>
        </div>
        <div className="hero-product">
          <div className="hero-product-menu" aria-label="Featured products">
            {PRODUCTS.map((item) => (
              <button key={item.slug} type="button" aria-pressed={selected === item.slug} aria-controls="featured-product" onClick={() => setSelected(item.slug)}>
                <span>{item.name}</span><ArrowRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="hero-product-media" id="featured-product">
            <Image src={product.image} alt={`${product.name} product preview`} fill priority sizes="(max-width: 767px) 100vw, 900px" className="object-cover object-top" />

          </div>
        </div>
        <div className="hero-product-footer">
          <div>
            <div className="mb-3"><StatusBadge status={product.status} /></div>
            <p className="mb-1 text-sm font-semibold">{product.name} <span className="ml-2 font-normal text-slate-500">{product.categoryName}</span></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{product.shortDescription}</p>
          </div>
          <Link href={`/products/${product.slug}`} className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-cyan-700 dark:text-cyan-400">Explore {product.name}<ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
