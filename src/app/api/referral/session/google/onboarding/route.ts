import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createReferralClient } from "@/lib/supabase";
import { GOOGLE_ONBOARDING_COOKIE, getPendingGooglePartner } from "@/lib/referral/google";
import { PortalError, portalErrorResponse, setPortalSession } from "@/lib/referral/session";
import { field, portalBody } from "@/lib/referral/validation";

export async function POST(request: Request) {
  try {
    const pending = await getPendingGooglePartner();
    if (!pending) throw new PortalError("Your Google sign-in has expired. Sign in again to continue.", 401);

    const body = await portalBody(request);
    if (body.consent !== true) throw new PortalError("Give your consent to continue.");

    const { data, error } = await createReferralClient().rpc("referral_register_google_partner", {
      p_auth_id: pending.authUser.id,
      p_email: pending.email,
      p_name: field(body.name, "Full name", 200, true),
      p_phone: field(body.phone, "Phone number", 40, true),
      p_role: field(body.professionalRole, "Professional role", 120, true),
      p_expectations: field(body.expectations, "Partnership goals", 1500, true),
      p_company: field(body.companyName, "Company or agency", 200, true),
    });
    if (error) throw error;
    if (data !== true) throw new PortalError("We couldn't register this Google account. Contact partner support for help with your account.", 403);

    const remaining = pending.expiresAt - Math.floor(Date.now() / 1000);
    if (remaining <= 0) throw new PortalError("Your profile was saved. Sign in again to continue.", 401);

    await setPortalSession(pending.token, remaining);
    (await cookies()).delete(GOOGLE_ONBOARDING_COOKIE);
    return NextResponse.json({ success: true, redirect: "/partner/tour?next=" + encodeURIComponent(pending.redirect) });
  } catch (error) {
    return portalErrorResponse(error);
  }
}
