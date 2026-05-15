'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroImage {
  id?: string;
  _id?: string;
  title: string;
  titleColor?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  description?: string | null;
  descriptionColor?: string | null;
  isActive: boolean;
}

export default function HeroSection() {
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const heroFrameClass =
    'relative w-full overflow-hidden aspect-square sm:aspect-[21/9] sm:min-h-[360px] lg:min-h-[420px]';
  
  // Initialize Embla Carousel (loop active)
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    
    const fetchHeroImages = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
        // force bypass cache on client side
        const res = await fetch(`${baseUrl}/api/hero-images/active?t=${Date.now()}`);
        if (!res.ok) throw new Error('Failed to fetch banner');
        
        const images = await res.json();
        
        if (isMounted && images.length > 0) {
          setHeroImages(images);
        }
      } catch (error) {
        console.error('Lỗi khi tải hero images:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHeroImages();
    
    return () => { isMounted = false; };
  }, []);

  // Update selected index on select
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  // Autoplay functionality (change slide every 5s)
  useEffect(() => {
    if (!emblaApi || heroImages.length <= 1) return;
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [emblaApi, heroImages.length]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  }, [emblaApi]);

  if (loading) {
    return (
      <section className="w-full bg-gray-100 flex items-center justify-center animate-pulse">
        <span className="text-gray-400">Loading Banner...</span>
      </section>
    );
  }

  if (heroImages.length === 0) {
    return (
      <section className="relative w-full bg-surface flex flex-col items-center justify-center py-24 sm:py-28">
         <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 tracking-tight leading-tight text-center">
            Sữa hạt <br/>
            <span className="text-primary font-semibold">handmade</span> mỗi ngày
         </h1>
      </section>
    );
  }

  const HeroOverlay = ({
    title,
    titleColor,
    description,
    descriptionColor,
  }: {
    title: string;
    titleColor?: string | null;
    description?: string | null;
    descriptionColor?: string | null;
  }) => (
    <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-5 md:inset-10 md:flex md:items-center">
      <div className="w-full md:max-w-2xl md:ml-4 lg:ml-14">
        <div className="rounded-[28px] bg-white/88 p-4 shadow-xl backdrop-blur-sm md:rounded-none md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-0">
          <div className="space-y-3 sm:space-y-4 md:space-y-5">
            <h2
              className="font-primary text-2xl leading-tight sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-[color:var(--text)]"
              style={titleColor?.trim() ? { color: titleColor } : undefined}
            >
              {title}
            </h2>
            {description?.trim() ? (
              <p
                className="max-w-xl text-sm leading-relaxed text-[color:var(--text-muted)] sm:text-base md:text-lg"
                style={descriptionColor?.trim() ? { color: descriptionColor } : undefined}
              >
                {description}
              </p>
            ) : null}
            <div className="pt-1 sm:pt-2">
              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-[color:var(--bg)] transition-colors hover:bg-primary-hover sm:w-auto sm:px-6 sm:text-base"
              >
                Xem sản phẩm
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const HeroImageLayer = ({
    src,
    mobileSrc,
    alt,
    eager = false,
  }: {
    src: string;
    mobileSrc?: string | null;
    alt: string;
    eager?: boolean;
  }) => (
    <>
      <picture>
        {mobileSrc?.trim() ? <source media="(max-width: 639px)" srcSet={mobileSrc} /> : null}
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover object-center"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </picture>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/35 via-black/10 to-transparent md:hidden" />
    </>
  );

  // Nếu chỉ có 1 hình thì không cần giao diện Swipe
  if (heroImages.length === 1) {
    return (
      <section className="relative w-full bg-white overflow-hidden flex items-center justify-center">
        <div className={heroFrameClass}>
          <HeroOverlay
            title={heroImages[0].title}
            titleColor={heroImages[0].titleColor}
            description={heroImages[0].description}
            descriptionColor={heroImages[0].descriptionColor}
          />
          <HeroImageLayer
            src={heroImages[0].imageUrl}
            mobileSrc={heroImages[0].mobileImageUrl}
            alt={heroImages[0].title || 'Hero Banner'}
            eager
          />
        </div>
      </section>
    );
  }

  // Giao diện Swipe (Carousel) cho nhiều hình
  return (
      <section className="relative w-full bg-white overflow-hidden flex items-center justify-center group">
      
      {/* Viewport content */}
      <div className="overflow-hidden w-full" ref={emblaRef}>
        <div className="flex touch-pan-y">
          {heroImages.map((image, index) => (
            <div 
              key={image.id || image._id || index} 
              className={`flex-[0_0_100%] min-w-0 ${heroFrameClass}`}
            >
              <HeroOverlay
                title={image.title}
                titleColor={image.titleColor}
                description={image.description}
                descriptionColor={image.descriptionColor}
              />
              <HeroImageLayer
                src={image.imageUrl}
                mobileSrc={image.mobileImageUrl}
                alt={image.title || `Hero Banner ${index + 1}`}
                eager={index === 0}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows (hiện khi hover trên desktop) */}
      <button 
        onClick={scrollPrev} 
        className="absolute left-4 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/70 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white md:flex md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button 
        onClick={scrollNext} 
        className="absolute right-4 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/70 text-gray-800 shadow-lg backdrop-blur-sm transition-all hover:bg-white md:flex md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-4">
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              index === selectedIndex 
                ? 'bg-primary scale-125 md:w-8 md:rounded-full' 
                : 'bg-white/60 hover:bg-white'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

    </section>
  );
}
