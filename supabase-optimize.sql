-- Supabase usage diagnostics. Run in the Supabase SQL editor.
-- Everything here is read-only except the commented-out DELETEs at the end:
-- review the results first, then uncomment only what you mean to remove.

-- 1. Table sizes
SELECT relname AS table_name,
       pg_size_pretty(pg_total_relation_size(relid)) AS total_size,
       n_live_tup AS rows
FROM pg_stat_user_tables
ORDER BY pg_total_relation_size(relid) DESC;

-- 2. Largest posts by content size (base64 images pasted in the editor show up here)
SELECT id, slug, pg_size_pretty(length(content)::bigint) AS content_size,
       (content LIKE '%data:image/%') AS has_inline_base64
FROM public.posts
ORDER BY length(content) DESC
LIMIT 30;

-- 3. Posts with duplicate titles
SELECT title, count(*) AS copies, array_agg(slug ORDER BY created_at) AS slugs
FROM public.posts
GROUP BY title
HAVING count(*) > 1
ORDER BY copies DESC;

-- 4. Storage: largest files per bucket
SELECT bucket_id, name,
       pg_size_pretty((metadata->>'size')::bigint) AS size
FROM storage.objects
ORDER BY (metadata->>'size')::bigint DESC NULLS LAST
LIMIT 50;

-- 5. Storage totals per bucket
SELECT bucket_id, count(*) AS files,
       pg_size_pretty(sum((metadata->>'size')::bigint)) AS total_size
FROM storage.objects
GROUP BY bucket_id;

-- 6. Gallery images not used by any post (image_url or content)
SELECT o.name, pg_size_pretty((o.metadata->>'size')::bigint) AS size
FROM storage.objects o
WHERE o.bucket_id = 'gallery'
  AND NOT EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.image_url LIKE '%' || o.name
       OR p.content LIKE '%' || o.name || '%'
  )
ORDER BY (o.metadata->>'size')::bigint DESC NULLS LAST;

-- ── Cleanup (disabled) ───────────────────────────────────────────────────────
-- Delete duplicate posts, keeping the oldest copy of each title:
-- DELETE FROM public.posts p
-- USING public.posts keep
-- WHERE p.title = keep.title AND p.created_at > keep.created_at;
--
-- Note: deleting rows from storage.objects does NOT free the file. Remove unused
-- images from the Storage dashboard (or the storage API) instead.
