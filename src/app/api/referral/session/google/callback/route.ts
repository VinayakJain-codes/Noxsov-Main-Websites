import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  createGoogleAuthClient, getGooglePartnerRegistration, GOOGLE_CALLBACK_PATH, GOOGLE_FLOW_COOKIE,
  GOOGLE_ONBOARDING_COOKIE, googlePartnerRedirect,
} from "@/lib/referral/google";
import { getPartnerProfile } from "@/lib/referral/db";
import { PORTAL_COOKIE_OPTIONS, REFERRAL_SESSION_COOKIE, setPortalSession } from "@/lib/referral/session";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const flow = cookieStore.get(GOOGLE_FLOW_COOKIE)?.value;
  const code = request.nextUrl.searchParams.get("code");

  function finish(location: string) {
    const response = new NextResponse(null, { status: 303, headers: { Location: location, "Referrer-Policy": "no-referrer" } });
    response.cookies.set("noxsov_partner_oauth_return", "", { ...PORTAL_COOKIE_OPTIONS, maxAge: 0 });
    response.cookies.set(GOOGLE_FLOW_COOKIE, "", { ...PORTAL_COOKIE_OPTIONS, path: GOOGLE_CALLBACK_PATH, maxAge: 0 });
    return response;
  }

  if (request.nextUrl.searchParams.get("error_code") === "signup_disabled") return finish("/partner/login?google=signup_disabled");
  if (!code || !flow || request.nextUrl.searchParams.has("error")) return finish("/partner/login?google=failed");

  try {
    const { storage, flowId, redirect } = JSON.parse(flow);
    if (!Array.isArray(storage) || typeof flowId !== "string" || typeof redirect !== "string") {
      return finish("/partner/login?google=failed");
    }
    const { data, error } = await createGoogleAuthClient(new Map(storage)).auth.exchangeCodeForSession(code, { flowId });
    if (error || !data.session || !data.user) return finish("/partner/login?google=failed");

    const registration = await getGooglePartnerRegistration(data.user);
    if (!registration) return finish("/partner/login?google=inactive");

    const target = googlePartnerRedirect(redirect);
    const session = data.session;
    const profile = registration.partner ? await getPartnerProfile(registration.partner.id) : null;
    if (profile?.portalConsentAcceptedAt && profile.professionalRole && profile.expectations) {
      await setPortalSession(session.access_token, session.expires_in);
      cookieStore.delete(GOOGLE_ONBOARDING_COOKIE);
      return finish(target);
    }

    const expiresAt = Math.floor(Date.now() / 1000) + session.expires_in;
    cookieStore.delete(REFERRAL_SESSION_COOKIE);
    cookieStore.set(GOOGLE_ONBOARDING_COOKIE, JSON.stringify([session.access_token, expiresAt, target]), {
      ...PORTAL_COOKIE_OPTIONS,
      maxAge: Math.min(session.expires_in, 15 * 60),
    });
    return finish("/partner/onboarding");
  } catch (error) {
    console.error("Unable to finish partner Google sign-in", error);
    return finish("/partner/login?google=failed");
  }
}
