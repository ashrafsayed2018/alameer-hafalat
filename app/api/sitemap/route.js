export const dynamic = 'force-dynamic' // Ensures it's always dynamic

import { articles } from '../../articles.js'
import { getAllAreaSlugs } from '../../areas.js'
import { ServicesList } from '../../data.js'
import { tags } from '../../tags.js'
import { createClient } from '../../../lib/supabase/server'

const SITE_URL = 'https://alameer-hafalat.com'

const toIso = (dateStr) => {
  if (!dateStr) return new Date().toISOString()

  const normalized = String(dateStr).replace(
    /(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/,
    '$1T$2:$3:$4.$5Z'
  )

  const parsed = new Date(normalized)
  if (!isNaN(parsed.getTime())) return parsed.toISOString()

  const fallback = new Date(dateStr)
  if (!isNaN(fallback.getTime())) return fallback.toISOString()

  return new Date().toISOString()
}

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// Encode each path segment so Arabic slugs produce valid sitemap URLs
const toUrl = (path) =>
  SITE_URL +
  String(path)
    .split('/')
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment))
      } catch {
        return encodeURIComponent(segment)
      }
    })
    .join('/')

const urlEntry = ({ path, lastmod, priority }) => `
  <url>
    <loc>${escapeXml(toUrl(path))}</loc>
    <lastmod>${lastmod || new Date().toISOString()}</lastmod>
    <priority>${priority.toFixed(2)}</priority>
  </url>`

const getDbPosts = async () => {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('posts')
      .select('slug, post_date, created_at, updated_at')
    return (data || []).filter((p) => p.slug)
  } catch {
    return []
  }
}

export async function GET() {
  const dbPosts = await getDbPosts()

  const staticEntries = [
    { path: '', priority: 1.0 },
    { path: '/services', priority: 0.9 },
    { path: '/areas', priority: 0.8 },
    { path: '/about', priority: 0.6 },
    { path: '/gallery', priority: 0.6 },
    { path: '/blog', priority: 0.7 },
    { path: '/contact', priority: 0.7 },
  ]

  const serviceEntries = ServicesList.map((service) => ({
    path: service.link,
    priority: 0.9,
  }))

  const areaEntries = getAllAreaSlugs().map((slug) => ({
    path: `/areas/${slug}`,
    priority: 0.7,
  }))

  // DB posts take precedence over static articles with the same slug
  const seenSlugs = new Set()
  const articleEntries = [
    ...dbPosts.map((p) => ({
      slug: p.slug,
      date: p.updated_at || p.post_date || p.created_at,
    })),
    ...[...articles].reverse().map((a) => ({ slug: a.slug, date: a.created_at })),
  ]
    .filter(({ slug }) => {
      if (!slug || seenSlugs.has(slug)) return false
      seenSlugs.add(slug)
      return true
    })
    .map(({ slug, date }) => ({
      path: `/articles/${slug}`,
      lastmod: toIso(date),
      priority: 0.6,
    }))

  const tagEntries = tags.map(({ slug }) => ({
    path: `/tags/${slug}`,
    priority: 0.5,
  }))

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
    ...staticEntries,
    ...serviceEntries,
    ...areaEntries,
    ...articleEntries,
    ...tagEntries,
  ]
    .map(urlEntry)
    .join('')}
</urlset>`

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
    },
  })
}
