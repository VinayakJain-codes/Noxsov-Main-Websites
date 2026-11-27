"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { PartnerProfile, PartnerSummary, PartnerUser } from "@/types/referral";

type SessionStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface PartnerSessionContextValue {
  partner: PartnerUser | null;
  profile: PartnerProfile | null;
  summary: PartnerSummary | null;
  status: SessionStatus;
  summaryLoading: boolean;
  signingOut: boolean;
  refreshSession: () => Promise<void>;
  ensureSummary: (force?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
}

const PartnerSessionContext = createContext<PartnerSessionContextValue | undefined>(undefined);

function isPortalRoute(pathname: string) {
  return pathname.startsWith("/partner") || pathname.startsWith("/admin");
}

export function PartnerSessionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [partner, setPartner] = useState<PartnerUser | null>(null);
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [summary, setSummary] = useState<PartnerSummary | null>(null);
  const [status, setStatus] = useState<SessionStatus>("idle");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const prevPathnameRef = useRef<string>(pathname);
  const lastFetchedAtRef = useRef<number>(0);
  const sessionInFlightRef = useRef<Promise<void> | null>(null);
  const summaryInFlightRef = useRef<Promise<void> | null>(null);
  const summaryLoadedRef = useRef<boolean>(false);

  const clearState = useCallback(() => {
    setPartner(null);
    setProfile(null);
    setSummary(null);
    summaryLoadedRef.current = false;
    setStatus("unauthenticated");
  }, []);

  const fetchProfileSession = useCallback(async () => {
    if (sessionInFlightRef.current) return sessionInFlightRef.current;

    const promise = (async () => {
      try {
        setStatus((current) => (current === "idle" ? "loading" : current));
        const response = await fetch("/api/referral/session?view=profile", {
          cache: "no-store",
        });
        if (!response.ok) {
          clearState();
          return;
        }
        const data = await response.json();
        lastFetchedAtRef.current = Date.now();

        if (data.authenticated && data.user?.role === "partner") {
          setPartner(data.user as PartnerUser);
          setProfile((data.profile as PartnerProfile | null) ?? null);
          setStatus("authenticated");
        } else {
          clearState();
        }
      } catch {
        // Public pages must remain unaffected if the portal endpoint is temporarily unreachable.
        clearState();
      } finally {
        sessionInFlightRef.current = null;
      }
    })();

    sessionInFlightRef.current = promise;
    return promise;
  }, [clearState]);

  const ensureSummary = useCallback(
    async (force = false) => {
      if (status !== "authenticated") return;
      if (summaryLoadedRef.current && !force) return;
      if (summaryInFlightRef.current) return summaryInFlightRef.current;

      const promise = (async () => {
        setSummaryLoading(true);
        try {
          const response = await fetch("/api/referral/session?view=summary", {
            cache: "no-store",
          });
          if (!response.ok) return;
          const data = await response.json();
          if (data.authenticated && data.user?.role === "partner") {
            setPartner(data.user as PartnerUser);
            if (data.summary) {
              const nextSummary = data.summary as PartnerSummary;
              setSummary(nextSummary);
              setProfile(nextSummary.profile ?? null);
              summaryLoadedRef.current = true;
            }
          } else {
            clearState();
          }
        } catch {
          // Fail silently; basic identity from profile remains available.
        } finally {
          setSummaryLoading(false);
          summaryInFlightRef.current = null;
        }
      })();

      summaryInFlightRef.current = promise;
      return promise;
    },
    [clearState, status]
  );

  const signOut = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const response = await fetch("/api/referral/session", { method: "DELETE" });
      if (response.ok) {
        clearState();
        router.refresh();
      }
    } catch {
      // Keep current state if network request fails.
    } finally {
      setSigningOut(false);
    }
  }, [clearState, router, signingOut]);

  // Initial session hydration on public routes, plus sync when returning from /partner or /admin routes.
  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (isPortalRoute(pathname)) return;

    const cameFromPortal = isPortalRoute(prev);
    if (status === "idle" || cameFromPortal) {
      summaryLoadedRef.current = false;
      void fetchProfileSession();
    }
  }, [fetchProfileSession, pathname, status]);

  // Re-sync quietly when returning to the browser tab after potential sign-in/sign-out elsewhere.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      if (isPortalRoute(pathname)) return;
      if (Date.now() - lastFetchedAtRef.current < 20_000) return;
      void fetchProfileSession();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [fetchProfileSession, pathname]);

  const value = useMemo<PartnerSessionContextValue>(
    () => ({
      partner,
      profile,
      summary,
      status,
      summaryLoading,
      signingOut,
      refreshSession: fetchProfileSession,
      ensureSummary,
      signOut,
    }),
    [ensureSummary, fetchProfileSession, partner, profile, signOut, signingOut, status, summary, summaryLoading]
  );

  return (
    <PartnerSessionContext.Provider value={value}>
      {children}
    </PartnerSessionContext.Provider>
  );
}

export function usePartnerSession() {
  const context = useContext(PartnerSessionContext);
  if (!context) {
    throw new Error("usePartnerSession must be used within a PartnerSessionProvider");
  }
  return context;
}
