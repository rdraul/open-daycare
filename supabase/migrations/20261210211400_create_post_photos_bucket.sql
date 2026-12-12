-- Storage bucket for post photos (public read via URL; uploads staff-only).
-- Paths are prefixed with the uploader's auth uid folder for update/delete.

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-photos', 'post-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "post_photos_bucket_read" ON storage.objects;
CREATE POLICY "post_photos_bucket_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'post-photos');

DROP POLICY IF EXISTS "post_photos_bucket_insert" ON storage.objects;
CREATE POLICY "post_photos_bucket_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'post-photos'
    AND (SELECT public.is_current_user_staff())
  );

DROP POLICY IF EXISTS "post_photos_bucket_update" ON storage.objects;
CREATE POLICY "post_photos_bucket_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'post-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'post-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "post_photos_bucket_delete" ON storage.objects;
CREATE POLICY "post_photos_bucket_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'post-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
