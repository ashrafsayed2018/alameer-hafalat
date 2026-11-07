import '@fortawesome/fontawesome-svg-core/styles.css'
import dynamic from 'next/dynamic'
import { Open_Sans } from 'next/font/google'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { AppProvider } from '../context'
import { SiteInfo } from './data'
import './globals.css'
import Loading from './loading'

const Navbar = dynamic(() => import('../components/Navbar'), { suspense: true })
const MenuDropDown = dynamic(() => import('../components/dropdowns/MenuDropDown'), { suspense: true })
const MapDropDown = dynamic(() => import('../components/dropdowns/MapDropDown'), { suspense: true })
const ShareDropDown = dynamic(() => import('../components/dropdowns/ShareDropDown'), { suspense: true })
const ContactDropDown = dynamic(() => import('../components/dropdowns/ContactDropDown'), { suspense: true })
const Footer = dynamic(() => import('../components/Footer'), { suspense: true })
const FloatingContactWrapper = dynamic(() => import('../components/FloatingContactWrapper'), { suspense: true })

const openSans = Open_Sans({ subsets: ['latin'] })

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://alameer-hafalat.com')

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SiteInfo.title,
  description: SiteInfo.description,
  icons: { icon: '/icon.ico' },
  verification: { google: 'DsAEdU_7q6zJlPUhicGtWsCdpwR9OQ39WgkUCft8Wpk' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
}

export default async function RootLayout({ children }) {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || headersList.get('x-invoke-path') || ''
  const isAdmin = pathname.startsWith('/admin')

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/#business`,
    name: SiteInfo.name,
    alternateName: SiteInfo.title,
    description: SiteInfo.description.replace(/^-\s*/, ''),
    url: SITE_URL,
    telephone: '+96596650623',
    image: new URL(SiteInfo.heroImage, SITE_URL).toString(),
    logo: new URL('/images/logo.png', SITE_URL).toString(),
    priceRange: '$$',
    address: { '@type': 'PostalAddress', addressCountry: 'KW' },
    areaServed: { '@type': 'Country', name: 'Kuwait' },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    sameAs: [SiteInfo.instagramUrl],
  }

  return (
    <html lang="ar" dir="rtl">
      <body className={`${openSans.className} ${isAdmin ? 'bg-gray-100' : 'bg-[#f8f4f4]'}`}>
        {!isAdmin && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
          />
        )}
        {isAdmin ? (
          children
        ) : (
          <AppProvider>
            <Suspense fallback={<Loading />}>
              <MenuDropDown />
              <MapDropDown />
              <ShareDropDown />
              <ContactDropDown />
              <Navbar />
              <main className="min-h-screen">{children}</main>
              <Footer />
              <FloatingContactWrapper />
            </Suspense>
          </AppProvider>
        )}
      </body>
    </html>
  )
}
