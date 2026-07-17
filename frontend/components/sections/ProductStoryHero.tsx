'use client';

import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import type { HeroImage, Product } from '@/lib/api/cms-api';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';

type StoryItem = {
  id: string;
  name: string;
  description: string;
  eyebrow: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  background: string;
  accent: string;
  titleColor: string;
  copyColor: string;
  milkColor: string;
};

const fallbackItems: StoryItem[] = [
  {
    id: 'cashew',
    name: 'Sữa hạt điều',
    description: 'Thơm bùi tự nhiên, sánh mịn vừa đủ cho một khởi đầu thật nhẹ.',
    eyebrow: 'Bùi · mịn · nguyên bản',
    background: '#f2dfbd',
    accent: '#9a642f',
    titleColor: '#3f2918',
    copyColor: '#654b36',
    milkColor: '#f5e3bd',
  },
  {
    id: 'almond',
    name: 'Sữa hạnh nhân',
    description: 'Vị thanh dịu và hương hạt rang tinh tế, dễ uống vào mọi thời điểm.',
    eyebrow: 'Thanh · thơm · nhẹ bụng',
    background: '#dcbf9e',
    accent: '#84502f',
    titleColor: '#382419',
    copyColor: '#604534',
    milkColor: '#ead2ad',
  },
  {
    id: 'black-sesame',
    name: 'Sữa mè đen',
    description: 'Đậm vị mè rang, béo sâu nhưng không ngấy cho nhịp chiều cần nạp lại.',
    eyebrow: 'Đậm · rang · giàu năng lượng',
    background: '#343238',
    accent: '#c2aac9',
    titleColor: '#fffaf2',
    copyColor: '#ded7df',
    milkColor: '#77727c',
  },
  {
    id: 'matcha',
    name: 'Sữa matcha',
    description: 'Matcha xanh dịu hòa cùng sữa hạt tươi, tỉnh táo mà vẫn êm bụng.',
    eyebrow: 'Xanh · dịu · tỉnh táo',
    background: '#a9c8a6',
    accent: '#315d3a',
    titleColor: '#173b24',
    copyColor: '#315b3d',
    milkColor: '#b9d2a4',
  },
  {
    id: 'strawberry',
    name: 'Sữa dâu',
    description: 'Hương dâu tươi vui, chua ngọt cân bằng cho một ngày nhiều màu sắc.',
    eyebrow: 'Tươi · vui · vừa ngọt',
    background: '#efc0c7',
    accent: '#a63f59',
    titleColor: '#5b2332',
    copyColor: '#74404d',
    milkColor: '#f3c0c5',
  },
];

const palette = fallbackItems.map(({ background, accent, titleColor, copyColor, milkColor }) => ({
  background,
  accent,
  titleColor,
  copyColor,
  milkColor,
}));

function createStoryItems(heroSlides: HeroImage[], products: Product[]): StoryItem[] {
  if (heroSlides.length > 0) {
    return heroSlides.map((slide, index) => {
      const colors = palette[index % palette.length];
      return {
        id: slide.id || slide._id || `hero-${index}`,
        name: slide.title || `Sữa hạt vị ${index + 1}`,
        description: slide.description || 'Nguyên bản, tươi mới và vừa vặn với từng nhịp trong ngày.',
        eyebrow: 'Sữa hạt Nhà Làm · Tươi mỗi ngày',
        imageUrl: resolveImageUrl(slide.imageUrl),
        mobileImageUrl: resolveImageUrl(slide.mobileImageUrl) || undefined,
        background: slide.backgroundColor || colors.background,
        accent: slide.accentColor || colors.accent,
        titleColor: slide.titleColor || colors.titleColor,
        copyColor: slide.descriptionColor || colors.copyColor,
        milkColor: colors.milkColor,
      };
    });
  }

  if (products.length > 1) {
    return products.slice(0, 6).map((product, index) => {
      const colors = palette[index % palette.length];
      return {
        id: product._id || product.slug || `product-${index}`,
        name: product.name,
        description: product.description || 'Sữa hạt tươi mới, làm theo mẻ nhỏ cho vị ngon nguyên bản.',
        eyebrow: product.subtitle || 'Sữa hạt Nhà Làm',
        imageUrl: resolveImageUrl(product.images?.[0]?.url),
        background: colors.background,
        accent: colors.accent,
        titleColor: colors.titleColor,
        copyColor: colors.copyColor,
        milkColor: colors.milkColor,
      };
    });
  }

  return fallbackItems;
}

function Bottle({ item, active }: { item: StoryItem; active: boolean }) {
  if (item.imageUrl) {
    return (
      <picture className="story-bottle-picture">
        <img
          src={item.imageUrl}
          alt={active ? item.name : ''}
          className="story-bottle-image"
          loading={active ? 'eager' : 'lazy'}
        />
      </picture>
    );
  }

  return (
    <div className="story-bottle-shell" aria-label={active ? `Chai ${item.name}` : undefined}>
      <span className="story-bottle-cap" />
      <span className="story-bottle-shine" />
      <span className="story-bottle-label">
        <small>NHÀ LÀM</small>
        <strong>{item.name.replace(/^Sữa\s*/i, '')}</strong>
        <em>TƯƠI MỖI NGÀY</em>
      </span>
    </div>
  );
}

export default function ProductStoryHero({
  heroSlides,
  products,
}: {
  heroSlides: HeroImage[];
  products: Product[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<number>();
  const [activeIndex, setActiveIndex] = useState(0);
  const items = useMemo(() => createStoryItems(heroSlides, products), [heroSlides, products]);
  const activeItem = items[Math.min(activeIndex, items.length - 1)] || fallbackItems[0];

  useEffect(() => {
    setActiveIndex((current) => Math.min(current, items.length - 1));
  }, [items.length]);

  useEffect(() => {
    const update = () => {
      frameRef.current = undefined;
      const section = sectionRef.current;
      if (!section || items.length <= 1) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      const next = Math.min(items.length - 1, Math.round(progress * (items.length - 1)));
      setActiveIndex((current) => (current === next ? current : next));
    };

    const requestUpdate = () => {
      if (frameRef.current !== undefined) return;
      frameRef.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frameRef.current !== undefined) window.cancelAnimationFrame(frameRef.current);
    };
  }, [items.length]);

  const scrollToItem = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const target = Math.min(items.length - 1, Math.max(0, index));
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const travel = Math.max(0, section.offsetHeight - window.innerHeight);
    const top = sectionTop + (items.length <= 1 ? 0 : (target / (items.length - 1)) * travel);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const heroStyle = {
    '--story-bg': activeItem.background,
    '--story-accent': activeItem.accent,
    '--story-title': activeItem.titleColor,
    '--story-copy': activeItem.copyColor,
    '--story-milk': activeItem.milkColor,
    height: `${Math.max(100, items.length * 100)}svh`,
  } as CSSProperties;

  return (
    <section ref={sectionRef} className="product-story relative border-b border-black/10" style={heroStyle}>
      <style jsx global>{`
        .product-story { background: var(--story-bg); transition: background-color .8s cubic-bezier(.22,1,.36,1); }
        .story-sticky { color: var(--story-title); }
        .story-grid { background-image: linear-gradient(color-mix(in srgb, var(--story-title) 10%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--story-title) 10%, transparent) 1px, transparent 1px); background-size: 72px 72px; }
        .story-ghost { color: color-mix(in srgb, var(--story-title) 8%, transparent); transition: color .8s ease; }
        .story-content-enter { animation: story-content-in .72s cubic-bezier(.22,1,.36,1) both; }
        .story-stage { perspective: 1100px; }
        .story-bottle { --bottle-x: 0px; --bottle-scale: 1; --bottle-opacity: 1; --bottle-blur: 0px; --bottle-rotate: 0deg; position:absolute; left:50%; top:50%; width:min(28vw,380px); height:min(72vh,650px); transform:translate3d(calc(-50% + var(--bottle-x)), -50%, 0) scale(var(--bottle-scale)) rotate(var(--bottle-rotate)); opacity:var(--bottle-opacity); filter:blur(var(--bottle-blur)); transition:transform .88s cubic-bezier(.22,1,.36,1), opacity .62s ease, filter .62s ease; will-change:transform,opacity,filter; }
        .story-bottle[data-position='previous'] { --bottle-x: -260px; --bottle-scale: .66; --bottle-opacity: .42; --bottle-blur: 4px; --bottle-rotate: -5deg; z-index:1; }
        .story-bottle[data-position='active'] { z-index:3; }
        .story-bottle[data-position='next'] { --bottle-x: 260px; --bottle-scale: .66; --bottle-opacity: .42; --bottle-blur: 4px; --bottle-rotate: 5deg; z-index:1; }
        .story-bottle[data-position='hidden-left'] { --bottle-x: -470px; --bottle-scale: .45; --bottle-opacity: 0; --bottle-blur: 8px; z-index:0; }
        .story-bottle[data-position='hidden-right'] { --bottle-x: 470px; --bottle-scale: .45; --bottle-opacity: 0; --bottle-blur: 8px; z-index:0; }
        .story-bottle-picture { display:block; width:135%; height:135%; margin:-17.5%; }
        .story-bottle-image { display:block; width:100%; height:100%; object-fit:contain; filter:drop-shadow(0 34px 30px rgba(32,24,18,.24)); }
        .story-bottle-shell { position:relative; width:72%; height:88%; margin:9% auto 0; border:2px solid rgba(255,255,255,.78); border-radius:52px 52px 38px 38px; background:linear-gradient(90deg,rgba(255,255,255,.72),color-mix(in srgb,var(--story-milk) 84%,white) 48%,rgba(255,255,255,.72)); box-shadow:inset -24px 0 36px color-mix(in srgb,var(--story-accent) 14%,transparent),0 36px 42px rgba(35,27,21,.22); }
        .story-bottle-cap { position:absolute; left:30%; top:-8%; width:40%; height:11%; border-radius:13px 13px 5px 5px; background:var(--story-accent); box-shadow:inset 0 7px rgba(255,255,255,.18); }
        .story-bottle-shine { position:absolute; left:12%; top:8%; width:10%; height:68%; border-radius:999px; background:linear-gradient(rgba(255,255,255,.7),rgba(255,255,255,.06)); filter:blur(2px); }
        .story-bottle-label { position:absolute; inset:34% 11% auto; min-height:34%; padding:22px 10px; border:1px solid color-mix(in srgb,var(--story-accent) 34%,transparent); background:color-mix(in srgb,var(--story-bg) 42%,white); color:var(--story-title); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; transform:rotate(-2deg); }
        .story-bottle-label small,.story-bottle-label em { font-size:9px; font-style:normal; font-weight:700; letter-spacing:.2em; }
        .story-bottle-label strong { margin:10px 0; font-family:var(--font-primary),sans-serif; font-size:clamp(1.2rem,2.1vw,2rem); line-height:.9; text-transform:uppercase; }
        @keyframes story-content-in { from { opacity:0; transform:translateY(26px); } to { opacity:1; transform:translateY(0); } }
        @media (max-width: 1023px) {
          .story-bottle { width:min(44vw,300px); height:min(56vh,520px); top:56%; }
          .story-bottle[data-position='previous'] { --bottle-x:-175px; }
          .story-bottle[data-position='next'] { --bottle-x:175px; }
        }
        @media (max-width: 639px) {
          .story-grid { background-size:48px 48px; }
          .story-bottle { width:64vw; height:40svh; top:50%; }
          .story-bottle-picture { width:118%; height:118%; margin:-9%; }
          .story-bottle-image { filter:drop-shadow(0 22px 22px rgba(32,24,18,.2)); }
          .story-bottle[data-position='previous'] { --bottle-x:-130px; --bottle-scale:.58; --bottle-opacity:.28; --bottle-blur:2px; }
          .story-bottle[data-position='next'] { --bottle-x:130px; --bottle-scale:.58; --bottle-opacity:.34; --bottle-blur:2px; }
          .story-bottle[data-position='hidden-left'] { --bottle-x:-260px; }
          .story-bottle[data-position='hidden-right'] { --bottle-x:260px; }
          .story-bottle-shell { border-radius:36px 36px 28px 28px; }
          .story-bottle-label { padding:14px 6px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .product-story,.story-bottle,.story-ghost { transition:none !important; }
          .story-content-enter { animation:none !important; }
        }
      `}</style>

      <div className="story-sticky sticky top-0 h-[100svh] overflow-hidden pt-20">
        <div className="story-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-[7%] top-[12%] h-[42vw] w-[42vw] rounded-full bg-[color:var(--story-accent)] opacity-20 blur-[100px] transition-colors duration-700" />
        <p className="story-ghost rhythm-display pointer-events-none absolute left-1/2 top-[46%] w-full -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center text-[clamp(6rem,15vw,15rem)] font-bold uppercase leading-none">
          {activeItem.name.replace(/^Sữa\s*/i, '')}
        </p>

        <div className="relative mx-auto grid h-[calc(100svh-5rem)] max-w-[1440px] grid-cols-12 px-5 sm:px-8 lg:px-12">
          <div className="relative z-20 col-span-12 flex flex-col pt-5 sm:pt-12 lg:col-span-5 lg:justify-center lg:pb-24 lg:pt-0">
            <div key={activeItem.id} className="story-content-enter">
              <p className="mb-3 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.2em] text-[color:var(--story-accent)] sm:mb-4 sm:text-xs sm:tracking-[.24em]">
                <span className="h-2 w-2 rounded-full bg-[color:var(--story-accent)]" /> {activeItem.eyebrow}
              </p>
              {items.length > 1 ? (
                <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-[color:var(--story-copy)]">
                  0{activeIndex + 1} / 0{items.length}
                </p>
              ) : null}
              <h1 className="rhythm-display max-w-[740px] text-[clamp(2.85rem,13vw,3.25rem)] font-semibold uppercase leading-[.84] [text-wrap:balance] sm:text-[clamp(3.25rem,7.2vw,7.5rem)]">
                {activeItem.name}
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[color:var(--story-copy)] sm:mt-5 sm:text-base lg:mt-7 lg:text-lg">
                {activeItem.description}
              </p>
              <Link href="/products" className="mt-4 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-[color:var(--story-accent)] sm:mt-6 sm:tracking-[.18em] lg:mt-8">
                Khám phá sản phẩm <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="story-stage pointer-events-none absolute inset-x-0 bottom-[9%] top-[43%] z-10 sm:bottom-[11%] sm:top-[39%] lg:bottom-[6%] lg:left-[42%] lg:right-0 lg:top-0">
            {items.map((item, index) => {
              const offset = index - activeIndex;
              const position = offset === 0 ? 'active' : offset === -1 ? 'previous' : offset === 1 ? 'next' : offset < 0 ? 'hidden-left' : 'hidden-right';
              return (
                <div
                  key={item.id}
                  className="story-bottle"
                  data-position={position}
                  aria-hidden={offset !== 0}
                  style={{
                    '--story-accent': item.accent,
                    '--story-bg': item.background,
                    '--story-title': item.titleColor,
                    '--story-milk': item.milkColor,
                  } as CSSProperties}
                >
                  <Bottle item={item} active={offset === 0} />
                </div>
              );
            })}
          </div>

          {items.length > 1 ? (
            <div className="absolute bottom-5 left-5 right-5 z-30 flex items-center justify-between sm:bottom-7 sm:left-8 sm:right-8 lg:left-12 lg:right-12">
              <div className="flex items-center gap-2">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToItem(index)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${index === activeIndex ? 'w-10 bg-[color:var(--story-accent)]' : 'w-4 bg-current opacity-20'}`}
                  aria-label={`Xem ${item.name}`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                />
              ))}
              <span className="ml-2 hidden items-center gap-2 text-[9px] font-bold uppercase tracking-[.18em] text-[color:var(--story-copy)] sm:flex">
                <ArrowDown className="h-3.5 w-3.5" /> Cuộn để đổi vị
              </span>
              </div>
              <div className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollToItem(activeIndex - 1)}
                disabled={activeIndex === 0}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-25 sm:h-12 sm:w-12"
                aria-label="Sản phẩm trước"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToItem(activeIndex + 1)}
                disabled={activeIndex === items.length - 1}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--story-accent)] text-white transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-25 sm:h-12 sm:w-12"
                aria-label="Sản phẩm tiếp theo"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
