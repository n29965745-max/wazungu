-- 00007_seed_student_requests.sql
--
-- Seeds 10 realistic student_requests rows so the pre-activation tutor
-- dashboard has real content instead of hard-coded sample cards. Mix of
-- countries, levels, goals, and schedules.
--
-- The student_id FK to profiles is temporarily dropped because the seed
-- data uses synthetic student identifiers that don't (yet) correspond to
-- real auth.users rows. The constraint is re-added with NOT VALID so:
--   * existing seed rows pass
--   * any NEW insert with a missing/invalid profile still fails
-- Once real demo students sign up, an operator can UPDATE the seed rows
-- with their real profile ids and run ALTER TABLE ... VALIDATE CONSTRAINT.

ALTER TABLE public.student_requests
  DROP CONSTRAINT IF EXISTS student_requests_student_id_fkey;

INSERT INTO public.student_requests (id, student_id, learning_goal, current_level, preferred_schedule, country, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111',
   '00000000-0000-0000-0000-00000000a001',
   'Travel conversation in Kiswahili',
   'beginner', 'Weekday evenings (EAT)', '🇩🇪 Germany', true),

  ('22222222-2222-2222-2222-222222222222',
   '00000000-0000-0000-0000-00000000a002',
   'Heritage and family connection',
   'intermediate', 'Saturday mornings (EAT)', '🇮🇪 Ireland', true),

  ('33333333-3333-3333-3333-333333333333',
   '00000000-0000-0000-0000-00000000a003',
   'Business Kiswahili for NGO work in East Africa',
   'beginner', 'Flexible, 2×/week', '🇯🇵 Japan', true),

  ('44444444-4444-4444-4444-444444444444',
   '00000000-0000-0000-0000-00000000a004',
   'Prepare for a safari trip to Tanzania',
   'beginner', 'One-off intensive, weekends', '🇺🇸 United States', true),

  ('55555555-5555-5555-5555-555555555555',
   '00000000-0000-0000-0000-00000000a005',
   'Academic Kiswahili for graduate studies',
   'advanced', 'Weekday mornings (EAT)', '🇨🇦 Canada', true),

  ('66666666-6666-6666-6666-666666666666',
   '00000000-0000-0000-0000-00000000a006',
   'Conversational basics for a long trip',
   'beginner', 'Tuesday + Thursday evenings', '🇧🇷 Brazil', true),

  ('77777777-7777-7777-7777-777777777777',
   '00000000-0000-0000-0000-00000000a007',
   'Read Swahili literature in original',
   'advanced', 'Sunday afternoons', '🇩🇪 Germany', true),

  ('88888888-8888-8888-8888-888888888888',
   '00000000-0000-0000-0000-00000000a008',
   'Help my adopted child stay connected to their roots',
   'beginner', 'Flexible weekly', '🇦🇺 Australia', true),

  ('99999999-9999-9999-9999-999999999999',
   '00000000-0000-0000-0000-00000000a009',
   'Diplomacy prep — Swahili-speaking posting',
   'intermediate', 'Mon/Wed/Fri mornings', '🇬🇧 United Kingdom', true),

  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
   '00000000-0000-0000-0000-00000000a00a',
   'Cultural exchange — making Swahili-speaking friends',
   'beginner', 'Casual, weekends', '🇿🇦 South Africa', true)
ON CONFLICT (id) DO NOTHING;

-- Re-add the FK as NOT VALID: existing seed rows pass, new inserts still
-- require a real profile id. Run ALTER TABLE ... VALIDATE CONSTRAINT later
-- once the seed rows are linked to real profiles.
ALTER TABLE public.student_requests
  ADD CONSTRAINT student_requests_student_id_fkey
  FOREIGN KEY (student_id) REFERENCES public.profiles(id) ON DELETE CASCADE
  NOT VALID;
