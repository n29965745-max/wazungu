# Operations Runbook — Cloud Workers / Wazungu

> Step-by-step playbooks for the operations that have to happen by a human.
> Each section lists what to do, why, and how to verify it landed.

---

## 1. Rotate a leaked Supabase service role key

**When to do this:** if `SUPABASE_SERVICE_ROLE_KEY` has appeared anywhere it
shouldn't (a screenshot, a chat log, a commit, a public URL, a paste). It
**must not** live in the database — that was the bug fixed in migration 00008.
But if it ever did, treat it as compromised.

### Steps

1. **Generate a new key** — Supabase Dashboard → Project → **Settings** →
   **API** → scroll to **Project API keys** → click **Generate new service role key**.
   (The old one is invalidated the moment you click it.)
2. **Update local dev** — open `.env.local`, paste the new key into
   `SUPABASE_SERVICE_ROLE_KEY=…`.
3. **Update Vercel** — Vercel Dashboard → Project → **Settings** →
   **Environment Variables** → `SUPABASE_SERVICE_ROLE_KEY` → **Update**.
   Repeat for each environment that has it (Production, Preview, Development).
4. **Update Supabase Edge Functions** — terminal:
   ```bash
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY='eyJhbGc...'
   supabase secrets list   # confirm
   ```
5. **Restart any long-running process** that loaded the old key — Vercel does
   this automatically on the next deploy; for local dev, restart `npm run dev`.
6. **Audit Supabase logs** — Supabase Dashboard → **Logs** → **API** for
   `service_role` queries in the window since the leak. Anything unexpected
   (reads/writes on tables you don't expect) is a red flag — investigate.

### Verification

```bash
# Local dev — should not error.
curl http://localhost:3000/api/paynecta/webhook -X POST \
  -H 'content-type: application/json' -d '{}' \
  | jq .   # expect {"ok":false,"error":"Missing reference"}

# Edge Function — should still answer.
supabase functions deploy activation-email --no-verify-jwt
curl https://YOUR_PROJECT.supabase.co/functions/v1/activation-email \
  -X POST -H 'content-type: application/json' -d '{}'
```

---

## 2. Seed the activation email URL in Supabase

The `notify_activation_email` trigger (migration 00008) reads the Edge
Function URL from `public.app_config`. It must be set **once per Supabase
project** after the first migration runs.

### Steps

1. Find the Edge Function URL — Supabase Dashboard → **Edge Functions** →
   `activation-email` → copy the **Invoke URL**. It looks like:
   ```
   https://YOUR_PROJECT_REF.supabase.co/functions/v1/activation-email
   ```
2. Run the seed in **Supabase SQL Editor**:
   ```sql
   INSERT INTO public.app_config (key, value, note)
   VALUES (
     'activation_email_function_url',
     'https://YOUR_PROJECT_REF.supabase.co/functions/v1/activation-email',
     'Edge Function invoked by notify_activation_email trigger'
   )
   ON CONFLICT (key) DO UPDATE
     SET value = EXCLUDED.value, updated_at = now();
   ```
3. Smoke-test the trigger — flip a test tutor to active in SQL Editor:
   ```sql
   -- Replace with a real test profile_id.
   UPDATE public.tutors
   SET    activation_status = 'active',
          activated_at = now()
   WHERE  profile_id = 'YOUR_TEST_PROFILE_ID';
   ```
   Check **Supabase Dashboard → Edge Functions → activation-email → Logs** —
   you should see one invocation within a few seconds.

---

## 3. Switch from Paynecta sandbox → live

**When to do this:** when the tutor activation flow is verified end-to-end
against the sandbox and you're ready to take real KES 100 payments.

### Steps

1. **Live Paynecta account** — register at https://paynecta.co.ke, complete
   KYC, and generate:
   - A live `PAYNECTA_API_KEY`
   - The merchant account email
   - A new `PAYNECTA_PAYMENT_CODE` (do not reuse the sandbox code)
2. **Webhook URL** — register the production webhook in the Paynecta
   dashboard:
   ```
   https://YOUR_PRODUCTION_DOMAIN.com/api/paynecta/webhook
   ```
3. **Update env vars**:
   - `.env.local` (dev only): `PAYNECTA_BASE_URL=https://paynecta.co.ke/api/v1`
     plus the live `PAYNECTA_API_KEY`, `PAYNECTA_EMAIL`, `PAYNECTA_PAYMENT_CODE`
   - **Vercel**: same four keys, for the Production environment
4. **Real-money smoke test** — use your own phone number, send yourself a
   real KES 100 STK push, confirm:
   - The prompt arrives
   - The webhook fires
   - `activation_payments.status` flips to `completed`
   - `tutors.activation_status` flips to `active`
   - The activation email lands in your inbox

---

## 4. Set up custom email delivery (SMTP)

The activation-email Edge Function currently uses Supabase's built-in
`generateLink({type:'magiclink'})` to deliver the email, which uses
Supabase's default magic-link template. For a real "congratulations" email
with our HTML, you need a custom SMTP or transactional-email provider.

### Option A — Supabase built-in SMTP (easiest)

1. Supabase Dashboard → **Authentication** → **SMTP Settings** → **Enable
   Custom SMTP**.
2. Configure with your transactional email provider (Resend, SendGrid,
   Postmark, AWS SES, etc.).
3. Supabase will use this SMTP for **all** auth emails (signup confirmation,
   password reset, magic link, etc.). The activation email goes through
   `generateLink` and inherits your SMTP.

### Option B — Edge Function sends directly via Resend

1. Get a Resend API key: https://resend.com/api-keys
2. Set Edge Function secrets:
   ```bash
   supabase secrets set SMTP_PROVIDER=resend
   supabase secrets set RESEND_API_KEY=re_xxx
   supabase secrets set EMAIL_FROM='Cloud Workers <[email protected]>'
   supabase secrets set APP_URL=https://yourdomain.com
   ```
3. Rewrite `supabase/functions/activation-email/index.ts` to call the
   Resend API directly (instead of `generateLink`). The migration-00008
   trigger stays the same.

---

## 5. Adding a new Supabase migration

```bash
# From the project root.
supabase migration new my_change

# Edit the generated supabase/migrations/<timestamp>_my_change.sql.
# All CREATE / ALTER must be idempotent (IF NOT EXISTS) so the migration
# can be re-run safely.

# Apply locally.
supabase db push

# Apply to production — Supabase Dashboard → Database → Migrations, or:
supabase db push --project-ref YOUR_PROJECT_REF
```

---

## 6. Redeploying the activation-email Edge Function

```bash
supabase functions deploy activation-email --no-verify-jwt
supabase functions list   # confirm the new revision is active
```

Then re-run the smoke test from §2 to confirm the trigger still reaches it.

---

## 7. Checking what's deployed to Vercel

```bash
vercel ls                              # recent deploys
vercel inspect <deployment-url>        # env + build details
vercel env ls                          # env vars per environment
```
