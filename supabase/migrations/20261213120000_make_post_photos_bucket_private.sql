-- Storage bucket 'post-photos': pasar a privado y acotar lectura por post.
-- Reparación del hallazgo de db-security-auditor sobre
-- supabase/migrations/20261210211400_create_post_photos_bucket.sql
-- (bucket public=true + policy post_photos_bucket_read irrestricta por
-- bucket_id => BOLA/IDOR de Storage: fotos de niños leíbles por URL pública
-- sin autenticación).
--
-- Reglas aplicadas:
--  a) Bucket a privado (UPDATE storage.buckets). La migración 20261210211400
--     YA ESTÁ APLICADA; no se edita, se corrige con esta migración hacia
--     adelante.
--  b) Se reemplaza la policy de lectura abierta por una SELECT TO authenticated
--     que exige: bucket_id = 'post-photos' AND
--     post_photos.url = storage.objects.name (path del objeto) AND permiso
--     sobre el post:
--         * staff/admin del mismo daycare que el autor del post, O
--         * padre vinculado (parent_children) a un niño taggeado en el post
--           (post_children).
--     Se reutilizan los helpers de 20261210211000_fix_posts_rls_recursion.sql
--     (auditados: SECURITY DEFINER, STABLE, SET search_path = ''):
--         get_current_user_daycare_id(), is_current_user_staff(),
--         get_post_author_daycare_id(post_id), is_parent_of_post_child(post_id).
--  c) Policies INSERT/UPDATE/DELETE del bucket NO se tocan (ya acotadas por
--     carpeta del uploader + is_current_user_staff).
--  d) Idempotente donde corresponde; nombres en inglés; SQL mínimo.
--
-- IMPACTO (destructivo para URLs públicas existentes):
--     Se convierten los valores EXISTENTES de post_photos.url que sean URLs
--     públicas de este bucket (.../object/public/post-photos/<path>) al path
--     del objeto, para que la policy matchee por path. Tras esto,
--     post_photos.url deja de ser una URL pública directamente navegable y
--     pasa a ser el path del objeto Storage; el frontend (paso posterior,
--     fuera de este alcance) debe generar URLs firmadas desde ese path.
--     Filas ya convertidas o con otro formato no se tocan (WHERE LIKE).

-- 1) Bucket a privado. Idempotente (setear public=false nuevamente no cambia).
UPDATE storage.buckets
SET public = false
WHERE id = 'post-photos';

-- 2) Quitar la policy de lectura abierta (lectura irrestricta de cualquier
--    objeto del bucket por bucket_id solamente).
DROP POLICY IF EXISTS "post_photos_bucket_read" ON storage.objects;

-- 3) Policy de lectura atada al vínculo. Requiere match exacto de bucket y
--    path, más permiso sobre el post (staff mismo daycare o padre vinculado).
CREATE POLICY "post_photos_bucket_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'post-photos'
    AND EXISTS (
      SELECT 1
      FROM public.post_photos pp
      JOIN public.posts p ON p.id = pp.post_id
      WHERE pp.url = storage.objects.name
        AND (
          -- staff/admin del mismo daycare que el autor del post
          (
            (SELECT public.is_current_user_staff())
            AND (SELECT public.get_post_author_daycare_id(p.id)) =
                (SELECT public.get_current_user_daycare_id())
          )
          OR
          -- padre vinculado a un niño taggeado en el post
          (SELECT public.is_parent_of_post_child(p.id))
        )
    )
  );

-- 4) Conversión de URLs públicas existentes a path de objeto, para que la
--    policy (pp.url = storage.objects.name) pueda matchear. Formato esperado:
--    https://<ref>.supabase.co/storage/v1/object/public/post-photos/<path>
--    Idempotente: el WHERE LIKE excluye filas ya convertidas y los que no
--    coincidan con el formato (quedan sin tocar para revisión manual).
UPDATE public.post_photos
SET url = regexp_replace(url, '^.*/object/public/post-photos/', '')
WHERE url LIKE '%/object/public/post-photos/%';
