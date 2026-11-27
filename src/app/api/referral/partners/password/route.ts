import { NextResponse } from "next/server";
import { createReferralClient } from "@/lib/supabase";
import { PortalError, requireSession, portalErrorResponse } from "@/lib/referral/session";
import { field, portalBody } from "@/lib/referral/validation";

export async function POST(request: Request) {
  try {
    await requireSession("admin");
    const body = await portalBody(request);
    const id = field(body.userId, "Partner", 120, true);
    if (typeof body.password !== "string" || body.password.length < 10 || body.password.length > 128) {
      throw new PortalError("Password must contain between 10 and 128 characters.");
    }
    const db = createReferralClient();
    const { data: partner, error } = await db.from("referral_users")
      .select("auth_user_id").eq("id", id).eq("role", "partner").maybeSingle();
    if (error) throw error;
    if (!partner) throw new PortalError("Partner not found.", 404);
    if (!partner.auth_user_id) throw new PortalError("This partner has no linked login account.", 409);
    const result = await db.auth.admin.updateUserById(partner.auth_user_id, { password: body.password });
    if (result.error) {
      // Do not log the credential-bearing request or provider response.
      if (result.error.status === 422 || result.error.status === 400) {
        throw new PortalError("Choose a different password that meets the authentication password policy.");
      }
      throw new PortalError("Unable to reset the password. Please try again.", 503);
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return portalErrorResponse(error);
  }
}
