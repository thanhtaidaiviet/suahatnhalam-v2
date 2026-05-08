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
  description?: string | null;
  descriptionColor?: string | null;
  isActive: boolean;
}

export default function HeroSection() {
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const heroFrameClass =
    'relative w-full aspect-[4/5] sm:aspect-[21/9] min-h-[360px] sm:min-h-[320px] lg:min-h-[420px]';
  
  // Initialize Embla Carousel (loop active)
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    
    const fetchHeroImages = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        // force bypass cache on client side
        const res = await fetch(`${baseUrl}/api/hero-images/active?t=${Date.now()}`);
        if (!res.ok) throw new Error('Failed to fetch banner');
        
        const images = await res.json();
        
        if (isMounted && images.length > 0) {
          setHeroImages(images);
        }
      } catch (error) {
        console.error('Lá»—i khi táº£i hero images:', error);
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
            Sá»¯a háº¡t <br/>
            <span className="text-primary font-semibold">handmade</span> má»—i ngÃ y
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
    <div className="absolute inset-10 z-10 hidden md:flex items-center">
      <div className="w-full">
        <div className="w-full">
          <div className="max-w-2xl ml-4 sm:ml-8 lg:ml-14">
            <div className="inline-flex">
              <div className="space-y-4 sm:space-y-5">
                <h2
                  className="font-primary text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[color:var(--text)]"
                  style={titleColor?.trim() ? { color: titleColor } : undefined}
                >
                  {title}
                </h2>
                {description?.trim() ? (
                  <p
                    className="text-[color:var(--text-muted)] text-base sm:text-lg leading-relaxed"
                    style={descriptionColor?.trim() ? { color: descriptionColor } : undefined}
                  >
                    {description}
                  </p>
                ) : null}
                <div className="pt-1 sm:pt-2">
                  <Link
                    href="/products"
                    className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-[color:var(--bg)] text-sm sm:text-base font-medium hover:bg-primary-hover transition-colors"
                  >
                    Xem sáº£n pháº©m
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Náº¿u chá»‰ cÃ³ 1 hÃ¬nh thÃ¬ ko cáº§n giao diá»‡n Swipe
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
          <img
            src={heroImages[0].imageUrl}
            alt={heroImages[0].title || "Hero Banner"}
            className="absolute inset-0 w-full h-full object-cover object-center"
            loading="eager"
            decoding="async"
          />
        </div>
      </section>
    );
  }

  // Giao diá»‡n Swipe (Carousel) cho nhiá»u hÃ¬nh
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
              <img
                src={image.imageUrl}
                alt={image.title || `Hero Banner ${index + 1}`}
                className="absolute inset-0 w-full h-full object-cover object-center"
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows (hiá»‡n khi hover trÃªn desktop) */}
      <button 
        onClick={scrollPrev} 
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/70 hover:bg-white text-gray-800 rounded-full shadow-lg transition-all z-10 backdrop-blur-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button 
        onClick={scrollNext} 
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/70 hover:bg-white text-gray-800 rounded-full shadow-lg transition-all z-10 backdrop-blur-sm opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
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
