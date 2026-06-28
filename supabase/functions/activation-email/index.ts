// Supabase Edge Function: activation-email
//
// Invoked by the `on_tutor_activated` Postgres trigger via pg_net when a
// tutor's activation_status flips to 'active'.
//
// Sends a "🎉 Your account is active" email with custom HTML body via Resend
// (https://resend.com). The recipient is looked up from auth.users using the
// service role key (runtime env, never the DB).
//
// Local dev:  supabase functions serve activation-email
// Deploy:      supabase functions deploy activation-email --no-verify-jwt
//
// Required secrets (set via `supabase secrets set ...`):
//   SUPABASE_URL                  (auto-set by Supabase)
//   SUPABASE_SERVICE_ROLE_KEY     (auto-set by Supabase)
//   RESEND_API_KEY                re_xxx — get from https://resend.com/api-keys
//   EMAIL_FROM                    "Cloud Workers <[email protected]>" — must
//                                 be a domain you've verified in Resend
//   APP_URL                       https://yourdomain.com — used in the CTA
//
// See docs/RUNBOOK.md §4 for the alternative path (Supabase built-in SMTP +
// magic-link template) if you don't want to use Resend.

// @ts-expect-error - Deno-specific import resolved at runtime
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

interface RequestPayload {
  profile_id: string;
  activated_at: string;
}

const SUBJECT = "🎉 Your Cloud Workers tutor account is active";

function htmlBody(firstName: string | null, dashboardUrl: string): string {
  const greeting = firstName ? `Hi ${escapeHtml(firstName)},` : "Hi there,";
  return `<!doctype html>
<html>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #111827; max-width: 560px; margin: 0 auto; padding: 24px;">
    <h1 style="font-size: 24px; margin: 0 0 16px 0; color: #6D28D9;">🎉 Your account is active</h1>
    <p>${greeting}</p>
    <p>Thank you for activating your account. You can now connect with students looking to learn Kiswahili and access all tutor features.</p>
    <p style="margin: 24px 0;">
      <a href="${dashboardUrl}" style="background-color: #6D28D9; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600;">
        Go to your dashboard
      </a>
    </p>
    <p style="color: #6B7280; font-size: 14px;">If you have any questions, reply to this email.</p>
    <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 24px 0;" />
    <p style="color: #9CA3AF; font-size: 12px;">Cloud Workers · Karibu Mwalimu Platform</p>
  </body>
</html>`;
}

function textBody(firstName: string | null, dashboardUrl: string): string {
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  return `${greeting}

Thank you for activating your account. You can now connect with students looking to learn Kiswahili and access all tutor features.

Go to your dashboard: ${dashboardUrl}

If you have any questions, reply to this email.

— Cloud Workers · Karibu Mwalimu Platform`;
}

// Defensive HTML escape for user-controlled fields (first_name) that we
// interpolate into the email body.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let payload: RequestPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (!payload.profile_id || !payload.activated_at) {
    return new Response("Missing profile_id or activated_at", { status: 400 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const emailFrom = Deno.env.get("EMAIL_FROM");
  const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:3000";

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(
      "Server misconfigured: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing in Edge Function env",
      { status: 500 },
    );
  }
  if (!resendApiKey || !emailFrom) {
    return new Response(
      "Server misconfigured: RESEND_API_KEY and EMAIL_FROM must be set. See docs/RUNBOOK.md §4.",
      { status: 500 },
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const [{ data: profile, error: profileErr }, { data: userRes, error: userErr }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, first_name, last_name")
        .eq("id", payload.profile_id)
        .maybeSingle(),
      supabase.auth.admin.getUserById(payload.profile_id),
    ]);

  if (profileErr) {
    return new Response(`Profile fetch failed: ${profileErr.message}`, { status: 500 });
  }
  if (userErr || !userRes?.user?.email) {
    return new Response(`User fetch failed: ${userErr?.message ?? "no user"}`, { status: 500 });
  }

  const firstName = profile?.first_name ?? null;
  const dashboardUrl = `${appUrl}/dashboard`;
  const html = htmlBody(firstName, dashboardUrl);
  const text = textBody(firstName, dashboardUrl);

  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: emailFrom,
      to: userRes.user.email,
      subject: SUBJECT,
      html,
      text,
    }),
  });

  if (!resendRes.ok) {
    const errText = await resendRes.text().catch(() => "");
    console.error(
      `Resend send failed: status=${resendRes.status} body=${errText.slice(0, 500)}`,
    );
    return new Response(
      `Email send failed: ${resendRes.status} ${errText.slice(0, 200)}`,
      { status: 502 },
    );
  }

  const resendBody = await resendRes.json().catch(() => null);
  const resendId = (resendBody && typeof resendBody === "object" && "id" in resendBody)
    ? (resendBody as { id?: string }).id ?? null
    : null;

  console.log(
    `Activation email sent: profile_id=${payload.profile_id} email=${userRes.user.email} resend_id=${resendId ?? "?"}`,
  );

  return new Response(
    JSON.stringify({
      ok: true,
      email: userRes.user.email,
      first_name: firstName,
      dashboard_url: dashboardUrl,
      resend_id: resendId,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    },
  );
});

// Exported for unit tests / local debugging.
export { SUBJECT, htmlBody, textBody };
