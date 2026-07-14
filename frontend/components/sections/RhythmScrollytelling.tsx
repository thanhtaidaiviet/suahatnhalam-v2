'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus, ShoppingBag } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  heroImagesApi,
  productsApi,
  type HeroImage as CmsHeroImage,
  type Product as CmsProduct,
} from '@/lib/api/cms-api';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';
import { formatVnd } from '@/lib/utils/format-vnd';
import { useCartStore } from '@/store/cart';
import type { Product } from '@/types';
import ProductStoryHero from './ProductStoryHero';

const moods = [
  {
    kicker: '07:15 / Khởi động',
    title: 'Một nhịp sáng\nnhẹ tênh.',
    copy: 'Đủ đầy để bắt đầu, vừa vặn để cơ thể không thấy nặng nề.',
    note: 'Êm · thanh · dễ uống',
  },
  {
    kicker: '10:30 / Giữa nhịp',
    title: 'Nạp lại.\nKhông chậm lại.',
    copy: 'Một khoảng nghỉ ngắn, một nguồn năng lượng thực vật đủ dài.',
    note: 'Gọn · nhanh · tự nhiên',
  },
  {
    kicker: '16:00 / Dịu xuống',
    title: 'Chiều mình\nmột chút.',
    copy: 'Vị bùi, độ sánh và chút ngọt tự nhiên cho cuối ngày dễ chịu hơn.',
    note: 'Bùi · sánh · vừa ngọt',
  },
];

const truths = [
  ['Hạt thật', 'Danh sách thành phần khó hiểu'],
  ['Làm mới theo mẻ', 'Sản xuất để nằm lâu trên kệ'],
  ['Vị ngọt tự nhiên', 'Đường tinh luyện'],
  ['Hương vị nguyên bản', 'Hương liệu lấn át'],
];

const productPalettes = [
  { accent: '#7d7d23', wash: '#e6e8c7', glow: '#bdc46a', ink: '#424412' },
  { accent: '#a85f3d', wash: '#f1d8c8', glow: '#df9b70', ink: '#60311f' },
  { accent: '#5f7660', wash: '#d9e5d4', glow: '#91ad87', ink: '#304532' },
  { accent: '#8a6844', wash: '#eadbc8', glow: '#c59b6b', ink: '#4f3824' },
  { accent: '#9b6577', wash: '#efd9df', glow: '#cf91a5', ink: '#583443' },
  { accent: '#547d82', wash: '#d5e7e6', glow: '#83b6b7', ink: '#2d4b4f' },
];

function getProductPalette(index: number) {
  return productPalettes[index % productPalettes.length];
}

function toAppProduct(product: CmsProduct, index: number): Product {
  const id = product._id || product.slug || `home-product-${index}`;
  return {
    _id: id,
    id,
    name: product.name,
    subtitle: product.subtitle,
    slug: product.slug,
    description: product.description || '',
    price: Number(product.price) || 0,
    originalPrice: product.originalPrice,
    discount: product.discount,
    images: (product.images || []).map((image) => ({
      url: image.url,
      alt: image.alt || product.name,
    })),
    image: product.images?.[0]?.url,
    categoryId: '',
    sku: product.sku || '',
    stock: typeof product.stock === 'number' ? product.stock : 999,
    rating: product.rating,
    tags: [],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function ProductVisual({
  product,
  priority = false,
  paletteIndex = 0,
  bottleMode = false,
}: {
  product?: CmsProduct;
  priority?: boolean;
  paletteIndex?: number;
  bottleMode?: boolean;
}) {
  const source = resolveImageUrl(product?.images?.[0]?.url);
  const palette = getProductPalette(paletteIndex);
  const visualStyle = {
    '--bottle-accent': palette.accent,
    '--bottle-wash': palette.wash,
    '--bottle-glow': palette.glow,
    '--bottle-ink': palette.ink,
  } as CSSProperties;

  if (source && !bottleMode) {
    return (
      <div className="rhythm-product-visual relative h-full w-full" style={visualStyle}>
        <span className="rhythm-product-halo absolute left-1/2 top-1/2 h-[72%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        <img
          src={source}
          alt={product?.images?.[0]?.alt || product?.name || 'Sữa hạt Nhà Làm'}
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_28px_28px_rgba(31,31,22,0.18)]"
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>
    );
  }

  return (
    <div className="rhythm-bottle" style={visualStyle} aria-label="Minh họa chai sữa hạt">
      <span className="rhythm-bottle__cap" />
      <span className="rhythm-bottle__label">
        <span>NHÀ LÀM</span>
        <strong>{product?.name || 'SỮA HẠT'}</strong>
        <small>{product?.subtitle || 'TƯƠI MỖI NGÀY'}</small>
      </span>
    </div>
  );
}

export default function RhythmScrollytelling() {
  const [products, setProducts] = useState<CmsProduct[]>([]);
  const [heroSlides, setHeroSlides] = useState<CmsHeroImage[]>([]);
  const [activeMood, setActiveMood] = useState(0);
  const [moodProgress, setMoodProgress] = useState(0);
  const [addedId, setAddedId] = useState('');
  const moodRef = useRef<HTMLElement>(null);
  const moodFrameRef = useRef<number>();
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    let alive = true;
    productsApi
      .getAll()
      .then((response) => {
        if (!alive) return;
        const list = Array.isArray(response)
          ? response
          : (response as unknown as { data?: CmsProduct[] })?.data || [];
        setProducts(list.filter((product) => product && product.name).slice(0, 8));
      })
      .catch(() => setProducts([]));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const section = moodRef.current;
    if (!section) return;

    const update = () => {
      moodFrameRef.current = undefined;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      const nextMood = Math.min(moods.length - 1, Math.round(progress * (moods.length - 1)));
      setMoodProgress(progress);
      setActiveMood((current) => (current === nextMood ? current : nextMood));
    };

    const requestUpdate = () => {
      if (moodFrameRef.current !== undefined) return;
      moodFrameRef.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (moodFrameRef.current !== undefined) window.cancelAnimationFrame(moodFrameRef.current);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    heroImagesApi
      .getActive()
      .then((slides) => {
        if (!alive) return;
        setHeroSlides(Array.isArray(slides) ? slides : []);
      })
      .catch(() => setHeroSlides([]));
    return () => {
      alive = false;
    };
  }, []);

  const moodProducts = moods.map((_, index) => products[index % Math.max(products.length, 1)]);
  const featured = moodProducts[activeMood];
  const catalog = useMemo(() => products.slice(0, 6), [products]);

  const intro = Math.min(1, moodProgress / 0.08);
  const outro = Math.max(0, Math.min(1, (moodProgress - 0.92) / 0.08));
  const timeline = moodProgress * (moods.length - 1);
  const bottleX = timeline <= 1 ? 62 - timeline * 142 : -80 + (timeline - 1) * 142;
  const bottleRotate = timeline <= 1 ? -4 + timeline * 8 : 4 - (timeline - 1) * 7;
  const bottleScale = 0.82 + intro * 0.2 - outro * 0.18;
  const bottleY = (1 - intro) * 90 + outro * 95;

  const handleAdd = (product: CmsProduct, index: number) => {
    const adapted = toAppProduct(product, index);
    addItem(adapted, 1);
    setAddedId(adapted._id);
    window.setTimeout(() => setAddedId(''), 1400);
  };

  return (
    <main className="rhythm-home overflow-clip bg-bg text-text">
      <style jsx global>{`
        .rhythm-home { --rhythm-line: color-mix(in srgb, var(--text) 16%, transparent); }
        .rhythm-display { font-family: var(--font-primary), var(--font-fallback), sans-serif; letter-spacing: -0.055em; }
        .rhythm-outline { color: transparent; -webkit-text-stroke: 1.5px color-mix(in srgb, var(--primary) 72%, transparent); }
        .rhythm-grid { background-image: linear-gradient(var(--rhythm-line) 1px, transparent 1px), linear-gradient(90deg, var(--rhythm-line) 1px, transparent 1px); background-size: 72px 72px; }
        .rhythm-marquee { animation: rhythm-marquee 22s linear infinite; }
        .rhythm-orbit { animation: rhythm-orbit 18s linear infinite; }
        .rhythm-product-halo { background: var(--bottle-glow); opacity: .42; filter: blur(42px); transition: background-color .7s ease; }
        .rhythm-mood-stage { isolation:isolate; transition:background-color .8s cubic-bezier(.22,1,.36,1); }
        .rhythm-mood-bottle { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; will-change:opacity,transform; }
        .rhythm-mood-bottle > * { max-height:100%; }
        .rhythm-mood-orb { border:1px solid color-mix(in srgb, var(--bottle-accent) 28%, transparent); box-shadow:0 0 90px color-mix(in srgb, var(--bottle-glow) 45%, transparent); transition:background-color .8s ease,border-color .8s ease; }
        .rhythm-particle { position:absolute; width:14px; height:22px; border:1px solid color-mix(in srgb, var(--bottle-accent) 60%, transparent); border-radius:80% 20% 70% 30%; background:color-mix(in srgb, var(--bottle-wash) 74%, white); animation:rhythm-float 5.5s ease-in-out infinite; opacity:.72; }
        .rhythm-particle:nth-child(2) { animation-delay:-1.8s; animation-duration:6.8s; }
        .rhythm-particle:nth-child(3) { animation-delay:-3.4s; animation-duration:7.2s; }
        .rhythm-particle:nth-child(4) { animation-delay:-.8s; animation-duration:6.1s; }
        .rhythm-bottle { position: relative; width: min(46vw, 230px); height: min(68vh, 470px); border: 2px solid color-mix(in srgb, var(--bottle-accent) 22%, white); border-radius: 42px 42px 34px 34px; background: linear-gradient(90deg, rgba(255,255,255,.92), color-mix(in srgb, var(--bottle-wash) 78%, white) 48%, rgba(255,255,255,.94)); box-shadow: inset -18px 0 30px color-mix(in srgb, var(--bottle-accent) 16%, transparent), 0 36px 60px rgba(31,31,22,.2); display:flex; align-items:center; justify-content:center; transition:background .7s ease, border-color .7s ease, box-shadow .7s ease; }
        .rhythm-bottle:before { content:''; position:absolute; top:-40px; width:42%; height:54px; border-radius:12px 12px 5px 5px; background:var(--bottle-accent); box-shadow: inset 0 7px rgba(255,255,255,.16); transition:background-color .7s ease; }
        .rhythm-bottle__label { width:78%; min-height:40%; padding:28px 12px; border:1px solid color-mix(in srgb, var(--bottle-accent) 28%, transparent); background:color-mix(in srgb, var(--bottle-wash) 38%, var(--bg)); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; color:var(--bottle-ink); transform:rotate(-3deg); transition:background-color .7s ease, color .7s ease; }
        .rhythm-bottle__label span,.rhythm-bottle__label small { font-size:10px; letter-spacing:.18em; }
        .rhythm-bottle__label strong { margin:8px 0; font-family:var(--font-primary); font-size:25px; line-height:1; }
        @keyframes rhythm-marquee { to { transform: translateX(-50%); } }
        @keyframes rhythm-orbit { to { transform: rotate(360deg); } }
        @keyframes rhythm-float { 0%,100% { transform:translate3d(0,0,0) rotate(-8deg); } 50% { transform:translate3d(8px,-18px,0) rotate(10deg); } }
        @media (max-width:1023px) {
          .rhythm-mood-copy { min-height:100svh; padding-bottom:42vh; }
          .rhythm-mood-stage { inset:auto 0 0 !important; height:46vh; opacity:.7 !important; }
          .rhythm-mood-stage .rhythm-particle { display:none; }
          .rhythm-mood-stage .rhythm-bottle { width:min(32vw,145px); height:min(36vh,300px); border-radius:28px 28px 24px 24px; }
          .rhythm-mood-stage .rhythm-bottle:before { top:-26px; height:36px; }
          .rhythm-mood-stage .rhythm-bottle__label { padding:18px 8px; }
          .rhythm-mood-stage .rhythm-bottle__label strong { font-size:17px; }
        }
        @media (prefers-reduced-motion: reduce) { .rhythm-home *, .rhythm-home *:before, .rhythm-home *:after { animation-duration:.01ms !important; animation-iteration-count:1 !important; scroll-behavior:auto !important; } }
      `}</style>

      <ProductStoryHero heroSlides={heroSlides} products={products} />

      <div className="overflow-hidden border-b border-primary bg-primary py-3 text-bg">
        <div className="rhythm-marquee flex w-max whitespace-nowrap text-xs font-semibold uppercase tracking-[0.24em]">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex gap-10 pr-10">
              <span>Nguyên bản</span><span>•</span><span>Tươi mỗi ngày</span><span>•</span><span>Không đường tinh luyện</span><span>•</span><span>Nhẹ bụng</span><span>•</span><span>Đủ chất</span><span>•</span>
            </span>
          ))}
        </div>
      </div>

      <section id="chon-nhip" ref={moodRef} className="relative h-[300svh] bg-surface lg:h-[340vh]">
        <div className="sticky top-0 min-h-[100svh] overflow-hidden pt-20">
          <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1440px] grid-cols-1 lg:grid-cols-2">
            <div className="rhythm-mood-copy relative z-10 flex flex-col justify-between border-b border-border p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
                <span>Chọn nhịp của bạn</span><span>0{activeMood + 1} / 03</span>
              </div>
              <div key={activeMood} className="animate-fade-in-up py-10">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">{moods[activeMood].kicker}</p>
                <h2 className="rhythm-display whitespace-pre-line text-[clamp(3.7rem,8vw,8rem)] font-semibold uppercase leading-[0.82]">
                  {moods[activeMood].title}
                </h2>
                <p className="mt-8 max-w-md text-base leading-relaxed text-text-muted sm:text-lg">{moods[activeMood].copy}</p>
              </div>
              <div className="flex items-end justify-between border-t border-border pt-5">
                <span className="text-xs uppercase tracking-[0.18em] text-primary">{moods[activeMood].note}</span>
                <div className="flex gap-2">
                  {moods.map((_, index) => <span key={index} className={`h-1.5 transition-all duration-500 ${index === activeMood ? 'w-12 bg-primary' : 'w-5 bg-border'}`} />)}
                </div>
              </div>
            </div>
            <div
              className="rhythm-mood-stage pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-20 lg:pointer-events-auto lg:relative lg:inset-auto lg:opacity-100"
              style={{
                ...({
                  '--bottle-accent': getProductPalette(activeMood).accent,
                  '--bottle-wash': getProductPalette(activeMood).wash,
                  '--bottle-glow': getProductPalette(activeMood).glow,
                } as CSSProperties),
                backgroundColor: getProductPalette(activeMood).wash,
              }}
            >
              <span className="rhythm-display absolute -left-10 top-10 text-[11rem] font-bold leading-none text-primary/[0.07]">0{activeMood + 1}</span>
              <div className="rhythm-mood-orb absolute left-1/2 top-1/2 h-[48vmin] w-[48vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ backgroundColor: getProductPalette(activeMood).glow }} />
              <div className="absolute inset-0">
                <span className="rhythm-particle left-[18%] top-[25%]" />
                <span className="rhythm-particle right-[18%] top-[32%]" />
                <span className="rhythm-particle bottom-[22%] left-[24%]" />
                <span className="rhythm-particle bottom-[18%] right-[23%]" />
              </div>
              <div
                className="relative z-10 h-[54vh] w-[48%] lg:h-[62vh] lg:w-[52%]"
                style={{
                  transform: `translate3d(${bottleX}px, ${bottleY}px, 0) rotate(${bottleRotate}deg) scale(${bottleScale})`,
                  opacity: 1 - outro * 0.85,
                  willChange: 'transform, opacity',
                }}
              >
                {moods.map((_, index) => {
                  const distance = Math.abs(timeline - index);
                  const opacity = Math.max(0, 1 - distance * 1.75);
                  return (
                    <div
                      key={`mood-bottle-${index}`}
                      className="rhythm-mood-bottle"
                      style={{ opacity, transform: `scale(${0.96 + opacity * 0.04})` }}
                      aria-hidden={index !== activeMood}
                    >
                      <ProductVisual product={moodProducts[index]} paletteIndex={index} bottleMode={!moodProducts[index]} priority={index === 0} />
                    </div>
                  );
                })}
              </div>
              <div className="absolute bottom-6 right-6 max-w-[230px] border-t border-primary/30 pt-3 text-right lg:bottom-12 lg:right-12 lg:pt-4">
                <p className="text-xs uppercase tracking-[0.18em] text-primary">{featured?.name || 'Sữa hạt Nhà Làm'}</p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-text-muted">Cuộn để đổi vị</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-primary bg-primary px-4 py-24 text-bg sm:px-6 sm:py-32 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-10 border-b border-bg/25 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-primary-soft">Reality check / 04</p>
              <h2 className="rhythm-display text-[clamp(3.5rem,8vw,8rem)] font-semibold uppercase leading-[0.82]">Trong chai.<br /><span className="text-primary-soft">Ngoài cuộc chơi.</span></h2>
            </div>
            <p className="max-w-sm text-base leading-relaxed text-bg/75 lg:col-span-4">Không cần những lời hứa vòng vo. Chúng mình giữ lại những điều nên có và bỏ đi những thứ không cần thiết.</p>
          </div>
          <div className="divide-y divide-bg/20">
            {truths.map(([yes, no], index) => (
              <div key={yes} className="group grid gap-4 py-7 sm:grid-cols-[64px_1fr_1fr] sm:items-center sm:py-9">
                <span className="text-xs text-primary-soft">0{index + 1}</span>
                <p className="rhythm-display flex items-center gap-4 text-2xl uppercase sm:text-4xl"><Check className="h-5 w-5 text-primary-soft" />{yes}</p>
                <p className="text-sm text-bg/45 line-through decoration-bg/50 sm:text-base">{no}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="bg-bg px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 flex flex-col gap-7 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Today&apos;s drop / 05</p>
              <h2 className="rhythm-display text-[clamp(3.6rem,7vw,7rem)] font-semibold uppercase leading-[0.82]">Chọn chai<br />đúng nhịp.</h2>
            </div>
            <Link href="/products" className="group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.14em] text-primary">Xem tất cả <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>

          {catalog.length ? (
            <div className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
              {catalog.map((product, index) => {
                const id = product._id || product.slug || `product-${index}`;
                return (
                  <article key={id} className="group relative flex min-h-[560px] flex-col border-b border-r border-border bg-bg p-5 transition-colors hover:bg-surface sm:p-7">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-text-muted">
                      <span>Drop 0{index + 1}</span><span>{product.stock === 0 ? 'Tạm hết' : 'Có sẵn hôm nay'}</span>
                    </div>
                    <Link href={product.slug ? `/products/${product.slug}` : '/products'} className="my-7 flex h-[300px] items-center justify-center p-6 transition-transform duration-500 group-hover:-translate-y-2">
                      <ProductVisual product={product} paletteIndex={index} />
                    </Link>
                    <div className="mt-auto">
                      <p className="mb-2 text-xs uppercase tracking-[0.16em] text-primary">{product.subtitle || 'Tươi mới theo mẻ'}</p>
                      <h3 className="rhythm-display text-3xl font-semibold uppercase leading-none">{product.name}</h3>
                      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                        <strong className="text-lg font-semibold">{formatVnd(product.price)}</strong>
                        <button type="button" disabled={product.stock === 0} onClick={() => handleAdd(product, index)} className="inline-flex h-12 items-center gap-2 border border-primary bg-primary px-4 text-xs font-semibold uppercase tracking-[0.12em] text-bg transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40">
                          {addedId === id ? <><Check className="h-4 w-4" /> Đã thêm</> : <><Plus className="h-4 w-4" /> Thêm chai</>}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid min-h-[420px] place-items-center border border-border bg-surface px-6 text-center">
              <div><ShoppingBag className="mx-auto mb-5 h-9 w-9 text-primary" /><h3 className="rhythm-display text-3xl font-semibold uppercase">Mẻ sữa mới đang được chuẩn bị</h3><p className="mt-3 text-text-muted">Xem cửa hàng để cập nhật những sản phẩm đang có hôm nay.</p><Link href="/products" className="mt-7 inline-flex items-center gap-2 bg-primary px-6 py-3 text-sm font-semibold text-bg">Đến cửa hàng <ArrowRight className="h-4 w-4" /></Link></div>
            </div>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-border bg-primary-soft px-4 py-28 sm:px-6 sm:py-36 lg:px-10">
        <div className="rhythm-grid absolute inset-0 opacity-[0.16]" />
        <div className="relative mx-auto max-w-[1200px] text-center">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-primary">Ngày mai / 06</p>
          <h2 className="rhythm-display text-[clamp(3.8rem,9.5vw,9rem)] font-semibold uppercase leading-[0.82]">Bạn muốn<br /><span className="rhythm-outline">bắt đầu</span><br />thế nào?</h2>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {['Nhẹ nhàng', 'Năng lượng', 'Đủ đầy'].map((label) => <Link key={label} href="#products" className="border border-primary px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary hover:text-bg sm:px-8">{label}</Link>)}
          </div>
        </div>
      </section>
    </main>
  );
}
