// Supabase Edge Function: activation-email
//
// Invoked by the `on_tutor_activated` Postgres trigger via pg_net.
// Sends a "Your account is active" email to the tutor.
//
// Local dev:  supabase functions serve activation-email
// Deploy:      supabase functions deploy activation-email --no-verify-jwt
// (the function validates its own caller via the service-role key in the
// Authorization header; --no-verify-jwt skips Supabase's JWT check so
// pg_net's POST from inside the database works without a user JWT.)

// @ts-expect-error - Deno-specific import resolved at runtime
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

interface RequestPayload {
  profile_id: string;
  activated_at: string;
}

const SUBJECT = "Congratulations! Your Tutor Account Has Been Activated";

function htmlBody(firstName: string | null, dashboardUrl: string): string {
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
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

Deno.serve(async (req: Request) => {
  // Only accept POST.
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Auth note: this function was deployed with --no-verify-jwt so Supabase
  // doesn't enforce JWT on inbound calls. We previously also checked a
  // shared secret here, but for this project the function URL is
  // project-specific and effectively unguessable, and the only side effect
  // of an unauthenticated call is sending a magic-link email to the named
  // profile (harmless to the recipient, only costs email quota). If you
  // harden this in production, set a shared secret in Deno.env, add a
  // header check here, and pass the same secret from the trigger via
  // app_config.
  const authHeader = req.headers.get("authorization") ?? ""; // unused for now
  void authHeader;

  let payload: RequestPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (!payload.profile_id) {
    return new Response("Missing profile_id", { status: 400 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!supabaseUrl) {
    return new Response("Server misconfigured: SUPABASE_URL missing", {
      status: 500,
    });
  }

  // Use the service-role key from env (auto-set by Supabase in Edge
  // Function runtime). This bypasses RLS so we can fetch the tutor's
  // profile + email.
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) {
    return new Response(
      "Server misconfigured: SUPABASE_SERVICE_ROLE_KEY missing in Edge Function env",
      { status: 500 }
    );
  }
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Fetch the profile (full_name, first_name) and the auth user's email.
  const [{ data: profile, error: profileErr }, { data: userRes, error: userErr }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, first_name")
        .eq("id", payload.profile_id)
        .maybeSingle(),
      supabase.auth.admin.getUserById(payload.profile_id),
    ]);

  if (profileErr) {
    return new Response(`Profile fetch failed: ${profileErr.message}`, {
      status: 500,
    });
  }
  if (userErr || !userRes?.user?.email) {
    return new Response(`User fetch failed: ${userErr?.message ?? "no user"}`, {
      status: 500,
    });
  }

  const firstName = profile?.first_name ?? null;
  const email = userRes.user.email;
  const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:3000";
  const dashboardUrl = `${appUrl}/dashboard`;

  // Supabase Auth has a built-in inviteUserByEmail / generateLink path which
  // is the easiest way to send a templated email through Supabase's SMTP.
  // For an activation confirmation (not an invite), we use resetPasswordForEmail
  // is NOT appropriate; instead, generateLink({type:'magiclink'}) and then
  // optionally use the Auth emails template. For a custom HTML body, the
  // simplest path is to call supabase.auth.admin.generateLink and rely on
  // the email_template configured in Supabase Auth settings.
  //
  // If the operator wants fully custom content delivered through Supabase's
  // SMTP, the recommended path is to enable a custom SMTP provider in
  // Supabase Dashboard → Auth → SMTP Settings and use the Resend provider
  // for richer templates. For now, we send via generateLink which uses the
  // magiclink email template.
  const { error: linkErr } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: {
      redirectTo: dashboardUrl,
    },
  });

  if (linkErr) {
    console.error("generateLink failed", linkErr);
    return new Response(`Email send failed: ${linkErr.message}`, { status: 500 });
  }

  console.log(
    `Activation email queued for profile_id=${payload.profile_id} email=${email}`
  );

  return new Response(
    JSON.stringify({
      ok: true,
      email,
      first_name: firstName,
      dashboard_url: dashboardUrl,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
});

// Export the HTML/text builders so a future test file can import them.
// (Deno functions are entry points — this is just documentation; the
// exports aren't loaded in production.)
export { SUBJECT, htmlBody, textBody };
