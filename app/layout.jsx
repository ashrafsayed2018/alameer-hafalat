import '@fortawesome/fontawesome-svg-core/styles.css'
import { Open_Sans } from 'next/font/google'
import SiteChrome from '../components/SiteChrome'
import { SiteInfo } from './data'
import './globals.css'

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

export default function RootLayout({ children }) {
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
      <body className={`${openSans.className} bg-[#f8f4f4]`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  )
}
