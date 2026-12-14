import Image from 'next/image'
import { LatestWorks, ServicesList } from '../app/data'

const featuredWorks = LatestWorks.filter((work) => work.description)
const gridWorks = LatestWorks.filter((work) => !work.description)

export default function Gallery() {
  return (
    <div className='mt-28 px-4 md:px-6 lg:px-8 xl:px-10'>
      <section className='mb-16'>
        <h2 className='headingColor'>أحدث أعمالنا</h2>
        <span className='headingBorderColor'></span>

        <div className='mb-10 space-y-8'>
          {featuredWorks.map((work, index) => (
            <article
              key={work.image}
              className={`flex flex-col gap-6 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-md md:items-center md:p-6 ${
                index % 2 ? 'md:flex-row-reverse' : 'md:flex-row'
              }`}
            >
              <div className='relative aspect-square w-full shrink-0 overflow-hidden rounded-xl md:w-[42%]'>
                <Image
                  src={work.image}
                  alt={`${work.title} بالكويت - الأمير للحفلات`}
                  fill
                  sizes='(min-width: 768px) 42vw, 100vw'
                  className='object-cover'
                />
              </div>
              <div className='flex-1'>
                <h3 className='mb-4 text-2xl font-bold text-[#00524e] md:text-3xl'>
                  {work.title}
                </h3>
                <p className='text-base leading-8 text-gray-700 md:text-lg md:leading-9'>
                  {work.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
          {gridWorks.map((work) => (
            <div
              key={work.image}
              className='relative aspect-square overflow-hidden rounded-lg shadow-lg transition duration-300 ease-in-out hover:shadow-xl'
            >
              <Image
                src={work.image}
                alt={`${work.title} بالكويت - الأمير للحفلات`}
                fill
                sizes='(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
                className='object-cover transition duration-300 hover:scale-105'
              />
            </div>
          ))}
        </div>
      </section>

      <h2 className='headingColor'>صور من اعمالنا</h2>
      <span className='headingBorderColor'></span>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
        {ServicesList.map((service, index) => {
          return (
            <div
              key={index}
              className='relative h-[600px] overflow-hidden rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:rotate-3 hover:shadow-xl'
            >
              <Image
                src={service.image}
                alt={service.title}
                width={500}
                height={500}
                objectFit='cover' // Ensures the image covers the container
                className='transition duration-300 transform hover:scale-110'
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
