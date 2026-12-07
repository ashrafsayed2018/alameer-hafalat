import { articles as staticArticles } from '../articles'
import { getPostList } from '../../lib/posts'
import BlogClient from './BlogClient'

export const revalidate = 3600

export default async function BlogPage() {
  const dbPosts = await getPostList()

  // Map DB posts to same shape as static articles
  const dbArticles = dbPosts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug || p.id,
    excerpt: p.excerpt || '',
    image: p.image_url || '/images/001.jpeg',
    created_at: p.post_date || p.created_at,
    service: null,
  }))

  // Merge: DB posts first, then static
  const allArticles = [...dbArticles, ...staticArticles].filter(
    (a) => a && a.title
  )

  return <BlogClient articles={allArticles} />
}
