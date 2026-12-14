import Image from 'next/image'
import { LatestWorks, ServicesList } from '../app/data'

export default function Gallery() {
  return (
    <div className='mt-28 px-4 md:px-6 lg:px-8 xl:px-10'>
      <section className='mb-16'>
        <h2 className='headingColor'>أحدث أعمالنا</h2>
        <span className='headingBorderColor'></span>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
          {LatestWorks.map((work) => (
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
