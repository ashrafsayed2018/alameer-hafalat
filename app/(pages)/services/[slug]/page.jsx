import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faPhone } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { articles } from '../../../articles'
import { ServicesList, SiteInfo } from '../../../data'

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://alameer-hafalat.com')

const toAbsoluteUrl = (path) => new URL(String(path || ''), SITE_URL).toString()

const normalizeSlug = (value = '') => {
  const str = String(value)

  try {
    return decodeURIComponent(str).normalize('NFC').trim()
  } catch {
    return str.normalize('NFC').trim()
  }
}

const getServiceBySlug = (slug) => {
  const target = normalizeSlug(slug)

  return ServicesList.find((s) => {
    const serviceSlug = String(s.link || '').split('/').pop() || ''
    return normalizeSlug(serviceSlug) === target
  })
}

const parseDate = (dateStr) => {
  if (!dateStr) return 0
  if (dateStr.includes('T')) {
    const standard = dateStr.replace(
      /(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/,
      '$1-$2-$3T$4:$5:$6.$7Z',
    )
    const ts = Date.parse(standard)
    if (!isNaN(ts)) return ts
    return Date.parse(dateStr) || 0
  }
  const dmy = dateStr.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  if (dmy) return new Date(`${dmy[3]}-${dmy[2]}-${dmy[1]}`).getTime()
  const ymd = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (ymd) return new Date(dateStr).getTime()
  return 0
}

// Rendered on each request. Vercel breaks static/ISR pages whose URL has Arabic
// characters (prerendered paths 404, ISR fails with "Invalid character in header
// content [x-next-cache-tags]" → 500). Supabase reads stay cached in lib/posts.js.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { slug } = await params
  const service = getServiceBySlug(slug)

  if (!service) {
    return {
      title: 'الخدمة غير موجودة',
    }
  }

  const canonical = toAbsoluteUrl(service.link)
  const ogImage = toAbsoluteUrl(service.image)

  return {
    metadataBase: new URL(SITE_URL),
    title: `${service.title} - ${SiteInfo.mobileNumber}`,
    description: service.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: service.title,
      description: service.description,
      url: canonical,
      images: [
        {
          url: ogImage,
          alt: service.title,
        },
      ],
    },
  }
}

export default async function ServicePage({ params }) {
  const { slug } = await params
  const service = getServiceBySlug(slug)

  if (!service) {
    notFound()
  }

  const serviceUrl = toAbsoluteUrl(service.link)
  const serviceJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      serviceType: service.title,
      description: service.description,
      url: serviceUrl,
      image: toAbsoluteUrl(service.image),
      areaServed: { '@type': 'Country', name: 'Kuwait' },
      provider: { '@id': `${SITE_URL}/#business` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: toAbsoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'خدمات', item: toAbsoluteUrl('/services') },
        { '@type': 'ListItem', position: 3, name: service.title, item: serviceUrl },
      ],
    },
  ]

  const relatedArticles = articles
    .filter((article) => article?.title && article?.service === service.title)
    .sort((a, b) => parseDate(b.created_at) - parseDate(a.created_at))

  return (
    <div className='mt-28 mb-20'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10'>
        <section className='overflow-hidden rounded-[32px] border border-[#00524e]/10 bg-white shadow-[0_20px_60px_-30px_rgba(0,82,78,0.35)]'>
          <div className='grid lg:grid-cols-[1.1fr_0.9fr]'>
            <div className='p-6 md:p-10 lg:p-12'>
              <span className='inline-flex rounded-full bg-[#00524e]/10 px-4 py-2 text-sm font-semibold text-[#00524e]'>خدمة مميزة في الكويت</span>
              <h1 className='mt-5 text-3xl md:text-5xl font-extrabold leading-tight text-[#00524e]'>{service.title}</h1>
              <p className='mt-5 text-lg leading-8 text-gray-600'>{service.description}</p>
              <div className='mt-6 grid gap-3 sm:grid-cols-3'>
                {['خدمة 24 ساعة', 'تغطية جميع مناطق الكويت', 'تنفيذ سريع ومنظم'].map((item) => (
                  <div key={item} className='rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700'>{item}</div>
                ))}
              </div>
              <div className='mt-8 grid gap-4 sm:grid-cols-2'>
                <a href={`${SiteInfo.telHref}`} className='inline-flex items-center justify-center rounded-2xl bg-[#00524e] px-6 py-4 text-base font-bold text-white transition hover:bg-[#003f3c]'>اتصل الآن</a>
                <a href={`https://wa.me/${SiteInfo.whatsappNumber}`} target='_blank' rel='noopener noreferrer' className='inline-flex items-center justify-center rounded-2xl bg-[#25D366] px-6 py-4 text-base font-bold text-white transition hover:bg-[#20bd5a]'>واتساب</a>
              </div>
              <div className='mt-8 grid gap-4 sm:grid-cols-3'>
                <div className='rounded-2xl bg-[#00524e] p-5 text-white'><p className='text-sm text-white/80'>للحجز السريع</p><p className='mt-2 text-2xl font-extrabold dir-ltr text-right'>{SiteInfo.mobileNumber}</p></div>
                <div className='rounded-2xl border border-gray-100 p-5'><p className='text-sm text-gray-500'>الجودة</p><p className='mt-2 text-lg font-bold text-[#00524e]'>معدات نظيفة ومعقمة</p></div>
                <div className='rounded-2xl border border-gray-100 p-5'><p className='text-sm text-gray-500'>الالتزام</p><p className='mt-2 text-lg font-bold text-[#00524e]'>مواعيد دقيقة وخدمة محترفة</p></div>
              </div>
            </div>
            <div className='relative bg-[#00524e] p-5 md:p-8'>
              <div className='absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.22),_transparent_55%)]' />
              <div className='relative overflow-hidden rounded-[28px] border border-white/15 bg-white/10 backdrop-blur-sm'>
                <Image src={service.image} alt={service.title} width={900} height={1100} className='aspect-[4/5] w-full object-cover' priority />
              </div>
            </div>
          </div>
        </section>
        <section className='grid gap-6 lg:grid-cols-[1.2fr_0.8fr]'>
          <div className='rounded-[28px] border border-gray-100 bg-white p-6 md:p-8 shadow-sm'>
            <h2 className='text-2xl font-bold text-[#00524e]'>تفاصيل الخدمة</h2>
            <div className='mt-5 space-y-4 text-base leading-8 text-gray-600'>
              <p>نقدّم في الأمير خدمة {service.title} بمستوى احترافي يناسب المناسبات الخاصة والرسمية، مع تجهيز منظم وسريع يراعي جودة التنفيذ وراحة الضيوف.</p>
              <p>نحرص على توفير أفضل تجربة من أول تواصل وحتى انتهاء المناسبة، مع مرونة في المواعيد وتغطية شاملة لجميع مناطق الكويت.</p>
            </div>
          </div>
          <div className='rounded-[28px] border border-gray-100 bg-[#f8fbfb] p-6 md:p-8 shadow-sm'>
            <h2 className='text-2xl font-bold text-[#00524e]'>لماذا تختار خدماتنا؟</h2>
            <div className='mt-5 grid gap-3'>
              {['خدمة 24 ساعة', 'أسعار تنافسية', 'التزام بالمواعيد', 'معدات نظيفة ومعقمة', 'فريق عمل محترف', 'تغطية لجميع مناطق الكويت'].map((item) => (
                <div key={item} className='flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm'><span className='text-amber-500'>✓</span><span>{item}</span></div>
              ))}
            </div>
          </div>
        </section>
        {relatedArticles.length ? (
          <section className='rounded-[32px] border border-gray-100 bg-white p-6 md:p-8 shadow-sm'>
            <div className='mb-6 flex flex-wrap items-end justify-between gap-3'>
              <div><h2 className='text-2xl md:text-3xl font-bold text-[#00524e]'>مقالات متعلقة بـ {service.title}</h2><p className='mt-2 text-gray-500'>محتوى مفيد مرتبط بنفس الخدمة لمساعدتك في الاختيار والتخطيط.</p></div>
            </div>
            <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3'>
              {relatedArticles.map((article) => (
                <div
                  key={article.id}
                  className='group flex h-full flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-md transition-all duration-300 hover:shadow-2xl'
                >
                  <div className='dir-ltr flex items-center justify-between bg-[#00524e] px-2 py-2 text-center text-sm font-bold text-white md:text-base'>
                    <span className='rounded bg-amber-500 px-2 py-1 text-xs text-white'>
                      {SiteInfo.mobileNumber}
                    </span>
                    <span className='flex-1 truncate px-1 text-center'>
                      {article.title}
                    </span>
                  </div>
                  <div className='relative h-[450px] w-full overflow-hidden bg-gray-50'>
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className='object-cover transition-transform duration-700 group-hover:scale-110'
                    />
                    <div className='absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/0' />
                  </div>
                  <div className='flex flex-1 flex-col p-5 text-center'>
                    <h3 className='mb-2 line-clamp-1 text-lg font-bold text-[#00524e]'>
                      {article.title}
                    </h3>
                    <div className='mb-3 flex items-center justify-center gap-2 text-xs text-gray-400' dir='ltr'>
                      <span>{article.created_at ? article.created_at.split('T')[0] : ''}</span>
                    </div>
                    <div className='mb-3'>
                      <Link
                        href={service.link}
                        className='inline-flex items-center rounded-full bg-[#00524e]/10 px-3 py-1 text-xs font-semibold text-[#00524e] transition-colors hover:bg-[#00524e] hover:text-white'
                      >
                        {service.title}
                      </Link>
                    </div>
                    <p className='mb-4 min-h-[4.5rem] line-clamp-5 text-sm leading-relaxed text-gray-500'>
                      {article.excerpt} {SiteInfo.mobileNumber}
                    </p>
                    <Link
                      href={`/articles/${article.slug}`}
                      className='mt-auto inline-block rounded-full border border-[#00524e] px-4 py-1 text-sm font-semibold text-[#00524e] transition-colors hover:bg-[#00524e] hover:text-white'
                    >
                      التفاصيل
                    </Link>
                  </div>
                  <div className='flex items-center justify-center gap-8 bg-[#00524e] py-3 text-white'>
                    <a
                      href={`${SiteInfo.telHref}`}
                      className='flex items-center gap-2 transition-colors hover:text-amber-400'
                    >
                      <FontAwesomeIcon icon={faPhone} className='h-5 w-5' />
                      <span className='text-sm font-bold'>اتصال</span>
                    </a>
                    <div className='h-6 w-[1px] bg-gray-500'></div>
                    <a
                      href={`https://wa.me/${SiteInfo.whatsappNumber}`}
                      className='flex items-center gap-2 transition-colors hover:text-green-400'
                    >
                      <FontAwesomeIcon icon={faWhatsapp} className='h-5 w-5' />
                      <span className='text-sm font-bold'>واتساب</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
