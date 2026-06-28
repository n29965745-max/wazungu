-- 00008_fix_activation_email_trigger.sql
--
-- Security fix: the old `notify_activation_email` trigger read the
-- Supabase service role key from `public.app_config` and sent it as
-- the Authorization header to the Edge Function. That key has admin
-- (service_role) on the entire project, so storing it in the database
-- violated defense in depth — anyone with INSERT/UPDATE on app_config
-- could have exfiltrated it.
--
-- This migration:
--   * drops the old trigger function and trigger
--   * recreates `notify_activation_email` without ever touching the
--     service role key (only the Edge Function URL is read from
--     `app_config`, and the function URL is not a secret)
--   * lets the Edge Function perform its own privileged work using
--     `SUPABASE_SERVICE_ROLE_KEY` from its runtime env (not the DB)
--
-- Production hardening (optional, recommended): add a shared secret
-- check in the Edge Function and pass it in the Authorization header.
-- That shared secret would live in `app_config` (it is NOT a service
-- role key) and only grants access to "send an email to the named
-- profile_id", which is harmless to the recipient.
--
-- Safe to re-run.

DROP TRIGGER IF EXISTS on_tutor_activated          ON public.tutors;
DROP FUNCTION IF EXISTS public.notify_activation_email();

CREATE OR REPLACE FUNCTION public.notify_activation_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, net
AS $$
DECLARE
  edge_function_url text;
  payload           jsonb;
BEGIN
  -- Only fire on the OLD -> 'active' transition (not on every status change).
  IF NEW.activation_status IS DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;
  IF OLD.activation_status IS NOT DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;

  SELECT value INTO edge_function_url
  FROM   public.app_config
  WHERE  key = 'activation_email_function_url';

  IF edge_function_url IS NULL THEN
    -- Don't crash the transaction; just log. The operator will see this in
    -- the Supabase logs and seed the URL. Activation itself still succeeds.
    RAISE NOTICE 'notify_activation_email: activation_email_function_url not configured in app_config';
    RETURN NEW;
  END IF;

  payload := jsonb_build_object(
    'profile_id',   NEW.profile_id,
    'activated_at', NEW.activated_at
  );

  -- No Authorization header. The Edge Function is deployed with
  -- --no-verify-jwt, and the URL is project-specific + unguessable.
  -- The Edge Function uses its OWN runtime env (SUPABASE_SERVICE_ROLE_KEY)
  -- for any privileged reads, so the DB never needs to know the service key.
  PERFORM net.http_post(
    url     := edge_function_url,
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body    := payload::text
  );

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_tutor_activated
  AFTER UPDATE OF activation_status ON public.tutors
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_activation_email();
