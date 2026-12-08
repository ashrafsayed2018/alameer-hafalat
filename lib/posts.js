import { cache } from 'react'
import { createPublicClient } from './supabase/public'

// No unstable_cache / ISR for Arabic paths: on Vercel the page path is sent as
// a cache-tag header, and Arabic paths are not valid header values (500 error).
// Queries are kept small instead: card fields only, and a limited recent list.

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

// Newest posts for "related articles" — avoids pulling the whole list per view
export const getRecentPosts = cache(async (limit = 8) => {
  try {
    const { data, error } = await createPublicClient()
      .from('posts')
      .select(LIST_FIELDS)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return data || []
  } catch (e) {
    console.error('getRecentPosts error:', e?.message || e)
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
