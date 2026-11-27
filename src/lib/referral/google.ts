import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { createAuthClient } from "@/lib/supabase";
import { safePortalRedirect } from "./redirect";
import { getAuthUser, getPortalAccount, googleIdentity } from "./session";

export const GOOGLE_CALLBACK_PATH = "/api/referral/session/google/callback";
export const GOOGLE_FLOW_COOKIE = "noxsov_referral_google_flow";
export const GOOGLE_ONBOARDING_COOKIE = "noxsov_referral_google_onboarding";

export function createGoogleAuthClient(storage: Map<string, string>) {
  return createAuthClient({
    persistSession: true,
    flowType: "pkce",
    storage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => { storage.set(key, value); },
      removeItem: (key) => { storage.delete(key); },
    },
  });
}

export function googlePartnerRedirect(target: string | null) {
  return safePortalRedirect(target && target.length <= 512 ? target : null, "partner");
}

export async function getGooglePartner(authUser: User) {
  if (!googleIdentity(authUser)) return null;
  const partner = await getPortalAccount(authUser.id);
  return partner?.role === "partner" ? partner : null;
}

export async function getPendingGooglePartner() {
  const value = (await cookies()).get(GOOGLE_ONBOARDING_COOKIE)?.value;
  if (!value) return null;

  let pending: unknown;
  try {
    pending = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(pending)) return null;
  const [token, expiresAt, target]: unknown[] = pending;
  if (typeof token !== "string" || typeof target !== "string" || typeof expiresAt !== "number" ||
      !Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return null;

  const authUser = await getAuthUser(token);
  if (!authUser) return null;
  const partner = await getGooglePartner(authUser);
  if (!partner) return null;

  return { authUser, partner, token, expiresAt, redirect: googlePartnerRedirect(target) };
}
