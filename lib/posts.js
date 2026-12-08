import { cache } from 'react'
import { createPublicClient } from './supabase/public'

// No unstable_cache here: on Vercel it attaches the page path as a cache tag
// header, and Arabic article paths are not valid header values (500 error).
// Pages using these are ISR (revalidate = 3600), so each page already hits
// Supabase at most once an hour; admin saves revalidate them immediately.

// Card fields only — never the full HTML content
const LIST_FIELDS = 'id, title, slug, excerpt, image_url, post_date, created_at, updated_at'
const FULL_FIELDS = `${LIST_FIELDS}, content`

const fetchPost = async (column, value) => {
  try {
    const { data, error } = await createPublicClient()
      .from('posts')
      .select(FULL_FIELDS)
      .eq(column, value)
      .limit(1)
      .maybeSingle()
    if (error) throw error
    return data
  } catch (e) {
    console.error('getPost error:', e?.message || e)
    return null
  }
}

// React cache() dedupes calls within a single render (metadata + page)
export const getPostList = cache(async () => {
  try {
    const { data, error } = await createPublicClient()
      .from('posts')
      .select(LIST_FIELDS)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  } catch (e) {
    console.error('getPostList error:', e?.message || e)
    return []
  }
})

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const getPost = cache(async (slugOrId) => {
  if (!slugOrId) return null
  const bySlug = await fetchPost('slug', slugOrId)
  if (bySlug) return bySlug
  return UUID_RE.test(slugOrId) ? fetchPost('id', slugOrId) : null
})
