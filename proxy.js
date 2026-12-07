import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { getDuplicateTarget } from './app/duplicates.mjs'

export async function proxy(request) {
  const { pathname } = request.nextUrl

  // Merged duplicate articles: permanent redirect, no database call
  if (pathname.startsWith('/articles/')) {
    const target = getDuplicateTarget(pathname.slice('/articles/'.length))
    if (!target) return NextResponse.next()
    const url = request.nextUrl.clone()
    url.pathname = `/articles/${encodeURIComponent(target)}`
    return NextResponse.redirect(url, 308)
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Protect /admin routes (except login and register)
  if (
    pathname.startsWith('/admin') &&
    !pathname.startsWith('/admin/login') &&
    !pathname.startsWith('/admin/register')
  ) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      return NextResponse.redirect(url)
    }
  }

  // Redirect logged-in users away from login/register
  if ((pathname === '/admin/login' || pathname === '/admin/register') && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

// Auth checks only run on /admin; /articles only for duplicate redirects.
// Public pages never hit Supabase here.
export const config = {
  matcher: ['/admin/:path*', '/articles/:path*'],
}
