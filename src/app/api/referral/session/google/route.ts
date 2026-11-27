import { NextRequest, NextResponse } from "next/server";
import { createGoogleAuthClient, GOOGLE_CALLBACK_PATH, GOOGLE_FLOW_COOKIE, googlePartnerRedirect } from "@/lib/referral/google";
import { PORTAL_COOKIE_OPTIONS } from "@/lib/referral/session";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const target = form.get("redirect");
    const redirect = googlePartnerRedirect(typeof target === "string" ? target : null);
    const host = request.headers.get("host");
    const portalOrigin = process.env.REFERRAL_PORTAL_URL || (host ? `${request.nextUrl.protocol}//${host}` : request.nextUrl.origin);
    const callbackUrl = new URL(GOOGLE_CALLBACK_PATH, portalOrigin);
    if (process.env.REFERRAL_PORTAL_URL && host !== callbackUrl.host) {
      return NextResponse.redirect(new URL("/api/referral/session/google", callbackUrl), 307);
    }
    const storage = new Map<string, string>();
    const { data, error } = await createGoogleAuthClient(storage).auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl.href },
    });
    if (error || !data.url || !data.flowId) throw error ?? new Error("Missing Google authorization URL or flow ID.");

    const response = NextResponse.redirect(data.url, 303);
    response.cookies.set("noxsov_partner_oauth_return", "1", { ...PORTAL_COOKIE_OPTIONS, maxAge: 600 });
    response.cookies.set(GOOGLE_FLOW_COOKIE, JSON.stringify({ redirect, flowId: data.flowId, storage: [...storage] }), {
      ...PORTAL_COOKIE_OPTIONS,
      path: GOOGLE_CALLBACK_PATH,
      maxAge: 10 * 60,
    });
    return response;
  } catch (error) {
    console.error("Unable to start partner Google sign-in", error);
    return new NextResponse(null, { status: 303, headers: { Location: "/partner/login?google=failed" } });
  }
}
