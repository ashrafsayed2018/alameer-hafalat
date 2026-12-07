'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { POSTS_TAG } from '../../lib/posts'
import { createClient } from '../../lib/supabase/server'

// Called after a post is created, edited or deleted so cached public pages
// (blog, articles, sitemap) refresh immediately instead of waiting an hour.
export async function revalidatePosts(slug) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false }

  revalidateTag(POSTS_TAG, 'max')
  revalidatePath('/blog')
  revalidatePath('/sitemap.xml')
  revalidatePath('/api/sitemap')
  if (slug) revalidatePath(`/articles/${encodeURIComponent(slug)}`)
  return { ok: true }
}
