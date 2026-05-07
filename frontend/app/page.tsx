'use client';

import HeroSection from '@/components/sections/HeroSection';
import StorySection from '@/components/sections/StorySection';
import ProductsSection from '@/components/sections/ProductsSection';
import CTASection from '@/components/sections/CTASection';
import Footer from '@/components/sections/Footer';

export default function Home() {
  return (
    <>
      <style>{`
        html {
          scroll-behavior: smooth;
        }
      `}</style>
      <main className="w-full overflow-x-hidden">
        <HeroSection />
        <StorySection />
        <ProductsSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
