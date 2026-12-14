-- Make post-photos bucket private: post_photos.url now stores the object
-- path only (signed URLs are minted at read time in lib/data/feed.ts).
-- Legacy rows that stored a full public URL are converted to paths.

UPDATE public.post_photos
SET url = regexp_replace(
  url,
  '^.*\/object\/(public|sign)\/post-photos\/',
  ''
)
WHERE url LIKE '%/object/public/post-photos/%'
   OR url LIKE '%/object/sign/post-photos/%';

UPDATE storage.buckets
SET public = false
WHERE id = 'post-photos';

-- Reading an object (required to mint a signed URL) now needs an
-- authenticated session; the object must still be known by its
-- unguessable path, and post_photos RLS gates row visibility.
DROP POLICY IF EXISTS "post_photos_bucket_read" ON storage.objects;
CREATE POLICY "post_photos_bucket_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'post-photos');
