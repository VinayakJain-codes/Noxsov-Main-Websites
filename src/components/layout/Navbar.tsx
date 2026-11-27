"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { CommandPalette } from "@/components/search/CommandPalette";
import { SovereignStatusModal } from "@/components/system/SovereignStatusModal";
import { PartnerAccountDock } from "@/components/referral/PartnerAccountDock";
import { PartnerAvatar } from "@/components/referral/PartnerAvatar";
import { useCart } from "@/context/CartContext";
import { usePartnerSession } from "@/context/PartnerSessionContext";
import {
  Activity,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";

const links = [
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Solutions" },
  { href: "/store", label: "Store" },
  { href: "/about", label: "Company" },
  { href: "/partner", label: "Partner portal" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen } = useCart();
  const { partner, profile, status, signingOut, signOut } = usePartnerSession();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const menuOpen = openPath === pathname;
  const isPartner = status === "authenticated" && partner?.role === "partner";

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (pathname.startsWith("/partner") || pathname.startsWith("/admin")) return null;

  return (
    <>
      <header className="site-nav">
        <div className="site-nav-inner">
          <BrandLogo />
          <nav aria-label="Main navigation" className="site-nav-links">
            {links.map(({ href, label }) => {
              const targetHref =
                href === "/partner" && isPartner ? "/partner/dashboard" : href;
              return (
                <Link
                  className={href === "/partner" ? "partner-nav-feature" : undefined}
                  key={href}
                  href={targetHref}
                  aria-current={pathname.startsWith(href) ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="site-nav-tools">
            <PartnerAccountDock />
            <button
              className="nav-icon"
              aria-label="Search website"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={18} />
            </button>
            <button
              className="nav-icon hidden sm:inline-flex"
              aria-label={`Open cart, ${cartCount} items`}
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && <span className="ml-1 text-xs">{cartCount}</span>}
            </button>
            <ThemeToggle />
            <Link href="/contact" className="primary-action site-nav-contact">
              Talk to our team
            </Link>
            <button
              className="nav-icon mobile-nav-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setOpenPath(menuOpen ? null : pathname)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mobile-site-links lg:hidden"
          >
            {isPartner && partner && (
              <div className="mb-3 rounded-2xl bg-[linear-gradient(125deg,#072732_0%,#0c434a_60%,#116366_100%)] p-4 text-white">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PartnerAvatar
                      src={partner.avatarUrl}
                      name={partner.name}
                      size={36}
                      className="ring-2 ring-teal-200/35"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {partner.name}
                      </div>
                      <div className="truncate text-xs text-teal-100/80">
                        {profile?.partnerCode || partner.email}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPath(null);
                      void signOut();
                    }}
                    disabled={signingOut}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <LogOut size={12} aria-hidden="true" />
                    <span>{signingOut ? "…" : "Sign out"}</span>
                  </button>
                </div>
                <Link
                  href="/partner/dashboard"
                  onClick={() => setOpenPath(null)}
                  className="mt-3 flex w-full items-center justify-between rounded-xl bg-teal-200 px-3.5 py-2.5 text-xs font-bold text-teal-950 hover:bg-white"
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard size={14} aria-hidden="true" />
                    Open Partner Dashboard
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}

            {[
              ...links,
              { href: "/contact", label: "Contact" },
              { href: "/store/license", label: "Verify a license" },
            ].map((link) => {
              const targetHref =
                link.href === "/partner" && isPartner
                  ? "/partner/dashboard"
                  : link.href;
              return (
                <Link
                  className={
                    link.href === "/partner" ? "partner-nav-feature" : undefined
                  }
                  key={link.href}
                  href={targetHref}
                  onClick={() => setOpenPath(null)}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="flex gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                className="secondary-action"
                onClick={() => {
                  setIsCartOpen(true);
                  setOpenPath(null);
                }}
              >
                Cart ({cartCount})
              </button>
              <button
                className="secondary-action"
                onClick={() => setStatusOpen(true)}
              >
                <Activity size={16} />
                System status
              </button>
            </div>
          </nav>
        )}
      </header>
      <CommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <SovereignStatusModal
        isOpen={statusOpen}
        onClose={() => setStatusOpen(false)}
      />
    </>
  );
}
