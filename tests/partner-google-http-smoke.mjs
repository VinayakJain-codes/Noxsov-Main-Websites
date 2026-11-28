import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const api = "/api/referral/session/google";
const avatarUrl = "https://lh3.googleusercontent.com/a/partner-photo";
const partner = { id: "partner-1", auth_user_id: "11111111-1111-4111-8111-111111111111", role: "partner", status: "active", email: "partner@example.test", name: "Invited Partner" };
const admin = { id: "admin-1", auth_user_id: "22222222-2222-4222-8222-222222222222", role: "admin", status: "active" };
const uninvited = { auth_user_id: "33333333-3333-4333-8333-333333333333", email: "New.Partner@example.test" };
const unverified = { auth_user_id: "44444444-4444-4444-8444-444444444444", email: "unverified@example.test", verified: false };
const accounts = [partner, admin];
const profiles = [{ id: "profile-1", user_id: partner.id, phone: "+91 9876543210", company_name: "Example Agency", payout_details: { method: "upi", upiId: "partner@upi" }, portal_consent_accepted_at: null }];
const codes = new Map();
const authUser = (account) => ({
  id: account.auth_user_id,
  app_metadata: { provider: "google" },
  user_metadata: { avatar_url: "https://untrusted.example.test/avatar", email_verified: true },
  identities: [{ provider: "google", identity_data: { full_name: "Google Profile Name", picture: avatarUrl, email: account.email ?? "admin@example.test", email_verified: account.verified ?? true } }],
});
const token = (account) => `access-${account.auth_user_id}`;

const supabase = createServer(async (request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const send = (value, status = 200) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(value));
  };
  const readBody = async () => {
    let raw = "";
    for await (const chunk of request) raw += chunk;
    return JSON.parse(raw);
  };

  if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
    const { auth_code, code_verifier } = await readBody();
    const flow = codes.get(auth_code);
    if (!flow || !code_verifier || createHash("sha256").update(code_verifier).digest("base64url") !== flow.challenge) {
      return send({ message: "Invalid code or verifier" }, 400);
    }
    codes.delete(auth_code);
    return send({ access_token: token(flow.account), refresh_token: "fixture-refresh", expires_in: 3600, token_type: "bearer", user: authUser(flow.account) });
  }
  if (url.pathname === "/auth/v1/user") {
    const account = [partner, admin, uninvited, unverified].find((candidate) => request.headers.authorization === `Bearer ${token(candidate)}`);
    return account ? send(authUser(account)) : send({ message: "Invalid session" }, 401);
  }
  if (request.headers.apikey !== "fixture-service") return send({ message: "Expected server key" }, 403);

  if (url.pathname === "/rest/v1/referral_users") {
    return send(accounts.filter((account) => url.searchParams.get("auth_user_id") === `eq.${account.auth_user_id}`));
  }
  if (url.pathname === "/rest/v1/referral_partner_profiles") {
    return send(profiles.filter((profile) => url.searchParams.get("user_id") === `eq.${profile.user_id}`));
  }
  if (url.pathname === "/rest/v1/rpc/referral_register_google_partner") {
    const { p_auth_id, p_email, p_name, p_phone, p_company, p_role, p_expectations } = await readBody();
    let account = accounts.find((item) => item.auth_user_id === p_auth_id);
    if (!account) {
      if (accounts.some((item) => item.email === p_email)) return send(false);
      account = { id: `partner-${accounts.length}`, auth_user_id: p_auth_id, role: "partner", status: "active", email: p_email };
      accounts.push(account);
    }
    if (account.role !== "partner" || account.status !== "active") return send(false);
    let profile = profiles.find((item) => item.user_id === account.id);
    if (!profile) {
      profile = { user_id: account.id, payout_details: { method: "bank_transfer" } };
      profiles.push(profile);
    }
    if (!profile.professional_role) {
      account.name = p_name;
      Object.assign(profile, { phone: p_phone, company_name: p_company, professional_role: p_role, expectations: p_expectations, portal_consent_accepted_at: new Date().toISOString() });
    }
    return send(true);
  }
  return send({ message: `Unexpected fixture request ${url.pathname}` }, 500);
});

await new Promise((ready) => supabase.listen(0, "127.0.0.1", ready));
const next = spawn(process.execPath, [resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "0"], {
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${supabase.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-anon",
    SUPABASE_SERVICE_ROLE_KEY: "fixture-service",
    REFERRAL_PORTAL_URL: "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
let logs = "";
next.stdout.on("data", (chunk) => { logs += chunk; });
next.stderr.on("data", (chunk) => { logs += chunk; });

const findCookie = (response, name) => response.headers.getSetCookie().find((cookie) => cookie.startsWith(`${name}=`));
const asHeader = (cookie) => cookie.split(";", 1)[0];
const portalCookie = "noxsov_referral_access";

try {
  let origin;
  for (let attempt = 0; attempt < 40; attempt++) {
    origin = logs.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (origin || next.exitCode !== null) break;
    await delay(200);
  }
  assert.ok(origin, "Next.js startup output must include its test URL");

  const call = (path, options) => fetch(`${origin}${path}`, { redirect: "manual", ...options });
  const begin = async (account, code, redirect = "/partner/profile?tab=details") => {
    const start = await call(api, { method: "POST", body: new URLSearchParams({ redirect }) });
    assert.equal(start.status, 303);
    const authorization = new URL(start.headers.get("location"));
    assert.equal(authorization.pathname, "/auth/v1/authorize");
    assert.equal(authorization.searchParams.get("provider"), "google");
    assert.equal(authorization.searchParams.get("redirect_to"), `${origin}${api}/callback`);
    assert.equal(authorization.searchParams.get("code_challenge_method"), "s256");
    const challenge = authorization.searchParams.get("code_challenge");
    assert.ok(challenge);
    codes.set(code, { account, challenge });
    const flow = findCookie(start, "noxsov_referral_google_flow");
    assert.match(flow, /HttpOnly/i);
    assert.match(flow, /SameSite=lax/i);
    assert.match(flow, /Secure/i);
    return asHeader(flow);
  };
  const finish = (code, cookie) => call(`${api}/callback?code=${code}`, { headers: { cookie } });
  const onboarding = (cookie, body) => call(`${api}/onboarding`, {
    method: "POST",
    headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  assert.match(await (await call("/partner/login")).text(), /Continue with Google/);
  assert.equal((await finish("missing", "")).headers.get("location"), "/partner/login?google=failed");
  for (const account of [unverified, admin, partner]) {
    if (account === partner) partner.status = "suspended";
    const code = account.auth_user_id;
    const rejected = await finish(code, await begin(account, code));
    assert.equal(rejected.headers.get("location"), "/partner/login?google=inactive");
    assert.equal(findCookie(rejected, portalCookie), undefined);
  }
  partner.status = "active";

  const flow = await begin(partner, "first");
  const fallback = await call("/?code=first", { headers: { cookie: "noxsov_partner_oauth_return=1" } });
  assert.equal(fallback.status, 307);
  assert.equal(new URL(fallback.headers.get("location"), origin).pathname, api + "/callback");
  const first = await call(fallback.headers.get("location").replace(origin, ""), {headers:{ cookie: flow }});
  assert.equal(first.headers.get("location"), "/partner/onboarding");
  const pending = asHeader(findCookie(first, "noxsov_referral_google_onboarding"));
  assert.match(findCookie(first, portalCookie), /Max-Age=0|Expires=Thu, 01 Jan 1970/);
  assert.equal((await call("/api/referral/referrals", { headers: { cookie: pending } })).status, 401);
  assert.equal((await call("/partner/dashboard", { headers: { cookie: pending } })).headers.get("location"), "/partner/login");
  const form = await (await call("/partner/onboarding", { headers: { cookie: pending } })).text();
  assert.match(form, /Complete your partner profile/);
  assert.match(form, /Google Profile Name/);
  assert.match(form, /Example Agency/);
  assert.match(form, /<input[^>]*name="consent"[^>]*>/);
  assert.doesNotMatch(form, /<input[^>]*name="consent"[^>]*checked/);
  assert.doesNotMatch(form, /partner-photo/);

  const details = { name: "Confirmed Full Name", phone: "+91 9123456789", companyName: "Confirmed Agency", professionalRole: "Consultant", expectations: "Refer local retailers" };
  assert.equal((await onboarding("", { ...details, consent: true })).status, 401);
  assert.equal((await onboarding(pending, { ...details, consent: "true" })).status, 400);
  assert.equal((await onboarding(pending, { ...details, phone: " ", consent: true })).status, 400);
  assert.equal(profiles[0].portal_consent_accepted_at, null);

  const complete = await onboarding(pending, { ...details, consent: true });
  assert.deepEqual(await complete.json(), { success: true, redirect: "/partner/tour?next=%2Fpartner%2Fprofile%3Ftab%3Ddetails" });
  const cookie = asHeader(findCookie(complete, portalCookie));
  assert.match(await (await call("/partner/tour", { headers: { cookie } })).text(), /Partner workspace tour/);
  assert.equal(profiles[0].professional_role, details.professionalRole);
  assert.equal(profiles[0].expectations, details.expectations);
  const info = await (await call("/api/referral/session", { headers: { cookie } })).json();
  assert.equal(info.user.name, details.name);
  assert.equal(info.user.avatarUrl, avatarUrl);
  assert.equal(profiles[0].phone, details.phone);
  assert.equal(profiles[0].company_name, details.companyName);
  assert.deepEqual(profiles[0].payout_details, { method: "upi", upiId: "partner@upi" });
  const originalConsent = profiles[0].portal_consent_accepted_at;
  assert.ok(originalConsent);
  assert.equal((await onboarding(pending, { ...details, name: "Stale retry", consent: true })).status, 200);
  assert.equal(profiles[0].portal_consent_accepted_at, originalConsent);
  assert.equal(partner.name, details.name);

  const returning = await finish("returning", await begin(partner, "returning", "//other.example.test"));
  assert.equal(returning.headers.get("location"), "/partner/dashboard");
  assert.match(findCookie(returning, portalCookie), /HttpOnly/i);

  const signup = await finish("signup", await begin(uninvited, "signup", "/partner/dashboard"));
  assert.equal(signup.headers.get("location"), "/partner/onboarding");
  const registration = asHeader(findCookie(signup, "noxsov_referral_google_onboarding"));
  const registrationForm = await call("/partner/onboarding", { headers: { cookie: registration } });
  assert.equal(registrationForm.status, 200);
  assert.ok((await registrationForm.text()).includes("new.partner@example.test"));
  assert.equal((await call("/api/referral/referrals", { headers: { cookie: registration } })).status, 401);
  assert.equal((await onboarding(registration, { ...details, consent: false })).status, 400);
  assert.equal(accounts.length, 2);

  const registered = await onboarding(registration, { ...details, consent: true, email: "spoofed@example.test", role: "admin" });
  assert.deepEqual(await registered.json(), { success: true, redirect: "/partner/tour?next=%2Fpartner%2Fdashboard" });
  const registeredCookie = asHeader(findCookie(registered, portalCookie));
  const session = await (await call("/api/referral/session", { headers: { cookie: registeredCookie } })).json();
  assert.equal(session.user.role, "partner");
  assert.equal(session.user.email, "new.partner@example.test");
  assert.equal(session.user.avatarUrl, avatarUrl);
  assert.equal((await call("/api/referral/partners", { headers: { cookie: registeredCookie } })).status, 403);
  assert.equal((await onboarding(registration, { ...details, consent: true })).status, 200);
  assert.equal(accounts.length, 3);

  const registeredReturn = await finish("registered-return", await begin(uninvited, "registered-return", "/partner/dashboard"));
  assert.equal(registeredReturn.headers.get("location"), "/partner/dashboard");
  console.log("Google partner registration, sign-in, onboarding, consent, avatar, and account restrictions passed.");
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  next.kill();
  supabase.closeAllConnections();
  supabase.close();
}
