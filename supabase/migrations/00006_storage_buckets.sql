-- 00006_storage_buckets.sql
--
-- Creates two Supabase Storage buckets used by the tutor profile flow:
--   * avatars        — public, image/* up to 5 MB, scoped by user_id folder
--   * intro-videos   — public, video/* up to 50 MB, scoped by user_id folder
--
-- RLS: authenticated users can upload/update/delete ONLY inside their own
-- folder (`<bucket>/<auth.uid()>/...`). Public read is allowed because
-- the bucket is public (used by /tutors/[id] public profile pages).

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880,
   ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('intro-videos', 'intro-videos', true, 52428800,
   ARRAY['video/mp4','video/webm','video/quicktime'])
ON CONFLICT (id) DO UPDATE SET
  public            = EXCLUDED.public,
  file_size_limit   = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Helper: extract the user-id folder segment from an object path.
-- e.g. `avatars/abc-123/avatar.jpg` -> `abc-123`
CREATE OR REPLACE FUNCTION storage.first_folder(name text)
RETURNS text
LANGUAGE sql IMMUTABLE
AS $$
  SELECT split_part(name, '/', 2);
$$;

-- ─── avatars policies ───────────────────────────────────────────────
DROP POLICY IF EXISTS "Public avatar read"  ON storage.objects;
DROP POLICY IF EXISTS "Owner avatar upload" ON storage.objects;
DROP POLICY IF EXISTS "Owner avatar update" ON storage.objects;
DROP POLICY IF EXISTS "Owner avatar delete" ON storage.objects;

CREATE POLICY "Public avatar read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Owner avatar upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND storage.first_folder(name) = auth.uid()::text
  );

CREATE POLICY "Owner avatar update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND storage.first_folder(name) = auth.uid()::text
  );

CREATE POLICY "Owner avatar delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND storage.first_folder(name) = auth.uid()::text
  );

-- ─── intro-videos policies ──────────────────────────────────────────
DROP POLICY IF EXISTS "Public intro-video read"  ON storage.objects;
DROP POLICY IF EXISTS "Owner intro-video upload" ON storage.objects;
DROP POLICY IF EXISTS "Owner intro-video update" ON storage.objects;
DROP POLICY IF EXISTS "Owner intro-video delete" ON storage.objects;

CREATE POLICY "Public intro-video read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'intro-videos');

CREATE POLICY "Owner intro-video upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'intro-videos'
    AND storage.first_folder(name) = auth.uid()::text
  );

CREATE POLICY "Owner intro-video update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'intro-videos'
    AND storage.first_folder(name) = auth.uid()::text
  );

CREATE POLICY "Owner intro-video delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'intro-videos'
    AND storage.first_folder(name) = auth.uid()::text
  );
