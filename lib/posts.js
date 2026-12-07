import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { createPublicClient } from './supabase/public'

export const POSTS_TAG = 'posts'
export const POSTS_REVALIDATE = 3600

// Card fields only — never the full HTML content
const LIST_FIELDS = 'id, title, slug, excerpt, image_url, post_date, created_at, updated_at'
const FULL_FIELDS = `${LIST_FIELDS}, content`

const fetchPostList = unstable_cache(
  async () => {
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
  },
  ['post-list'],
  { tags: [POSTS_TAG], revalidate: POSTS_REVALIDATE }
)

const fetchPost = unstable_cache(
  async (column, value) => {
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
  },
  ['post-by'],
  { tags: [POSTS_TAG], revalidate: POSTS_REVALIDATE }
)

// React cache() dedupes calls within a single render (metadata + page)
export const getPostList = cache(() => fetchPostList())

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const getPost = cache(async (slugOrId) => {
  if (!slugOrId) return null
  const bySlug = await fetchPost('slug', slugOrId)
  if (bySlug) return bySlug
  return UUID_RE.test(slugOrId) ? fetchPost('id', slugOrId) : null
})
