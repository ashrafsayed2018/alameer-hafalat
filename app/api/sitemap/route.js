export const revalidate = 3600

import { articles } from '../../articles.js'
import { getAllAreaSlugs } from '../../areas.js'
import { ServicesList } from '../../data.js'
import { tags } from '../../tags.js'
import { getPostList } from '../../../lib/posts'

const SITE_URL = 'https://alameer-hafalat.com'

// Returns null for unknown dates so lastmod is omitted instead of changing on every request
const toIso = (dateStr) => {
  if (!dateStr) return null
  const str = String(dateStr)

  const dmy = str.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  if (dmy) return new Date(`${dmy[3]}-${dmy[2]}-${dmy[1]}T00:00:00Z`).toISOString()

  const normalized = str.replace(
    /(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/,
    '$1T$2:$3:$4.$5Z'
  )
  const parsed = new Date(normalized)
  return isNaN(parsed.getTime()) ? null : parsed.toISOString()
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
    <loc>${escapeXml(toUrl(path))}</loc>${
      lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ''
    }
    <priority>${priority.toFixed(2)}</priority>
  </url>`

export async function GET() {
  const dbPosts = (await getPostList()).filter((p) => p.slug)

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
