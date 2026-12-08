'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '../../lib/supabase/server'

// Called after a post is created, edited or deleted so cached public pages
// (blog, articles, sitemap) refresh immediately instead of waiting an hour.
export async function revalidatePosts() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false }

  revalidatePath('/blog')
  revalidatePath('/api/sitemap')
  // All article pages: related-articles lists change too
  revalidatePath('/articles/[slug]', 'page')
  return { ok: true }
}
