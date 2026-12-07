'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { AppProvider } from '../context'

const Navbar = dynamic(() => import('./Navbar'), { suspense: true })
const MenuDropDown = dynamic(() => import('./dropdowns/MenuDropDown'), { suspense: true })
const MapDropDown = dynamic(() => import('./dropdowns/MapDropDown'), { suspense: true })
const ShareDropDown = dynamic(() => import('./dropdowns/ShareDropDown'), { suspense: true })
const ContactDropDown = dynamic(() => import('./dropdowns/ContactDropDown'), { suspense: true })
const Footer = dynamic(() => import('./Footer'), { suspense: true })
const FloatingContactWrapper = dynamic(() => import('./FloatingContactWrapper'), { suspense: true })

// Picks admin vs public chrome on the client, so the root layout doesn't need
// headers() — which made every page dynamic and uncacheable.
export default function SiteChrome({ children }) {
  const pathname = usePathname() || ''

  if (pathname.startsWith('/admin')) {
    return <div className="min-h-screen bg-gray-100">{children}</div>
  }

  return (
    <AppProvider>
      {/* Page content stays outside Suspense so notFound() can still send a real 404 */}
      <Suspense fallback={null}>
        <MenuDropDown />
        <MapDropDown />
        <ShareDropDown />
        <ContactDropDown />
        <Navbar />
      </Suspense>
      <main className="min-h-screen">{children}</main>
      <Suspense fallback={null}>
        <Footer />
        <FloatingContactWrapper />
      </Suspense>
    </AppProvider>
  )
}
