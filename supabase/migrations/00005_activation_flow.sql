-- 00005_activation_flow.sql
--
-- Adds the schema required by the tutor activation flow:
--   * phone + full_name on profiles
--   * new tutor profile fields + activation_status enum-as-text
--   * activation_payments table for Paynecta STK push tracking
--   * student_requests table for the marketplace surface
--   * RLS for both new tables
--   * trigger that copies signup metadata (phone, full_name) into profiles
--   * trigger that fires the activation-email Edge Function via pg_net
--     when a tutor's activation_status flips to 'active'
--
-- Safe to re-run: every CREATE uses IF NOT EXISTS, every ALTER uses
-- IF NOT EXISTS / ADD COLUMN IF NOT EXISTS, every policy is dropped
-- before being created.

------------------------------------------------------------------------
-- 1. profiles: phone + full_name
------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone      text,
  ADD COLUMN IF NOT EXISTS full_name  text;

------------------------------------------------------------------------
-- 2. tutors: profile + activation columns
------------------------------------------------------------------------
ALTER TABLE public.tutors
  ADD COLUMN IF NOT EXISTS headline              text,
  ADD COLUMN IF NOT EXISTS profile_photo_url     text,
  ADD COLUMN IF NOT EXISTS languages_spoken      text[]     NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS teaching_experience   integer,
  ADD COLUMN IF NOT EXISTS education             text,
  ADD COLUMN IF NOT EXISTS certifications        text[]     NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS availability_schedule jsonb      NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS mpesa_phone           text,
  ADD COLUMN IF NOT EXISTS activation_status     text       NOT NULL DEFAULT 'new'
    CHECK (activation_status IN ('new','profile_incomplete','awaiting_payment','active','suspended')),
  ADD COLUMN IF NOT EXISTS activated_at          timestamptz,
  ADD COLUMN IF NOT EXISTS profile_completion_pct integer   NOT NULL DEFAULT 0
    CHECK (profile_completion_pct BETWEEN 0 AND 100);

CREATE INDEX IF NOT EXISTS idx_tutors_activation_status ON public.tutors (activation_status);
CREATE INDEX IF NOT EXISTS idx_tutors_active_listing
  ON public.tutors (activation_status, is_verified)
  WHERE activation_status = 'active';

------------------------------------------------------------------------
-- 3. activation_payments
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activation_payments (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id          uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  paynecta_reference  text        NOT NULL UNIQUE,
  merchant_request_id text,
  checkout_request_id text,
  amount              integer     NOT NULL,
  status              text        NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','completed','failed')),
  mpesa_receipt       text,
  phone               text        NOT NULL,
  completed_at        timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activation_payments_profile ON public.activation_payments (profile_id);
CREATE INDEX IF NOT EXISTS idx_activation_payments_status  ON public.activation_payments (status);

ALTER TABLE public.activation_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Tutors read own activation payments"  ON public.activation_payments;
DROP POLICY IF EXISTS "Tutors insert own activation payments" ON public.activation_payments;

CREATE POLICY "Tutors read own activation payments"
  ON public.activation_payments
  FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "Tutors insert own activation payments"
  ON public.activation_payments
  FOR INSERT
  WITH CHECK (profile_id = auth.uid());

-- Updates go through the service-role webhook handler, not directly from the client.

------------------------------------------------------------------------
-- 4. student_requests
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_requests (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id         uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  learning_goal      text        NOT NULL,
  current_level      text        NOT NULL
    CHECK (current_level IN ('beginner','intermediate','advanced')),
  preferred_schedule text        NOT NULL,
  country            text,
  is_active          boolean     NOT NULL DEFAULT true,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_student_requests_active
  ON public.student_requests (is_active, created_at DESC);

ALTER TABLE public.student_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students manage own requests"   ON public.student_requests;
DROP POLICY IF EXISTS "Active tutors read requests"    ON public.student_requests;

CREATE POLICY "Students manage own requests"
  ON public.student_requests
  FOR ALL
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Active tutors read requests"
  ON public.student_requests
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tutors t
      WHERE t.profile_id = auth.uid()
        AND t.activation_status = 'active'
    )
  );

------------------------------------------------------------------------
-- 5. sync_user_metadata_to_profile — copy phone/full_name on signup
------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_user_metadata_to_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET
    full_name  = COALESCE(NEW.raw_user_meta_data->>'full_name',  profiles.full_name),
    first_name = COALESCE(NEW.raw_user_meta_data->>'first_name', profiles.first_name),
    last_name  = COALESCE(NEW.raw_user_meta_data->>'last_name',  profiles.last_name),
    phone      = COALESCE(NEW.raw_user_meta_data->>'phone',      profiles.phone)
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_metadata_sync ON auth.users;
CREATE TRIGGER on_auth_user_metadata_sync
  AFTER INSERT OR UPDATE OF raw_user_meta_data ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_user_metadata_to_profile();

------------------------------------------------------------------------
-- 6. notify_activation_email — fires Edge Function on activation
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_config (
  key        text        PRIMARY KEY,
  value      text        NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  note       text
);

-- Ensure pg_net is available (Supabase enables it by default; safe no-op otherwise).
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.notify_activation_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, net
AS $$
DECLARE
  edge_function_url text;
  service_key       text;
  payload           jsonb;
BEGIN
  -- Only fire on the OLD -> 'active' transition.
  IF NEW.activation_status IS DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;
  IF OLD.activation_status IS NOT DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;

  SELECT value INTO edge_function_url FROM public.app_config WHERE key = 'activation_email_function_url';
  SELECT value INTO service_key       FROM public.app_config WHERE key = 'supabase_service_role_key';

  IF edge_function_url IS NULL THEN
    RAISE NOTICE 'notify_activation_email: activation_email_function_url not configured in app_config';
    RETURN NEW;
  END IF;

  payload := jsonb_build_object(
    'profile_id',  NEW.profile_id,
    'activated_at', NEW.activated_at
  );

  PERFORM net.http_post(
    url     := edge_function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || COALESCE(service_key, '')
    ),
    body    := payload::text
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_tutor_activated ON public.tutors;
CREATE TRIGGER on_tutor_activated
  AFTER UPDATE OF activation_status ON public.tutors
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_activation_email();

------------------------------------------------------------------------
-- 7. updated_at touch helper on activation_payments
------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.touch_activation_payments_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.completed_at := COALESCE(NEW.completed_at, OLD.completed_at);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS activation_payments_touch ON public.activation_payments;
CREATE TRIGGER activation_payments_touch
  BEFORE UPDATE ON public.activation_payments
  FOR EACH ROW EXECUTE FUNCTION public.touch_activation_payments_updated_at();
