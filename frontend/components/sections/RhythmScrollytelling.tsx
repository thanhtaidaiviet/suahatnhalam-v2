'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus, ShoppingBag } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useState } from 'react';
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
      <span className="rhythm-bottle__neck" />
      <span className="rhythm-bottle__milk" />
      <span className="rhythm-bottle__shine" />
      <span className="rhythm-bottle__base" />
    </div>
  );
}

export default function RhythmScrollytelling() {
  const [products, setProducts] = useState<CmsProduct[]>([]);
  const [heroSlides, setHeroSlides] = useState<CmsHeroImage[]>([]);
  const [addedId, setAddedId] = useState('');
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

  const catalog = useMemo(() => products.slice(0, 6), [products]);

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
        .rhythm-bottle { position:relative; width:min(52vw,290px); height:min(72vh,560px); border:2px solid rgba(255,255,255,.82); border-radius:72px 72px 44px 44px; background:linear-gradient(90deg,rgba(255,255,255,.46) 0%,rgba(255,255,255,.1) 18%,rgba(255,255,255,.22) 52%,rgba(255,255,255,.58) 82%,rgba(255,255,255,.24) 100%); box-shadow:inset 12px 0 18px rgba(255,255,255,.5),inset -12px 0 24px color-mix(in srgb,var(--bottle-accent) 12%,transparent),inset 0 -12px 22px rgba(255,255,255,.3),0 48px 78px rgba(31,31,22,.24); display:flex; align-items:center; justify-content:center; isolation:isolate; transition:border-color .7s ease,box-shadow .7s ease; }
        .rhythm-bottle:after { content:''; position:absolute; inset:8px; z-index:-1; border:1px solid rgba(255,255,255,.48); border-radius:64px 64px 38px 38px; pointer-events:none; }
        .rhythm-bottle__cap { position:absolute; top:-64px; left:50%; z-index:5; width:42%; height:38px; transform:translateX(-50%); border:1px solid color-mix(in srgb,var(--bottle-accent) 72%,black); border-radius:10px 10px 6px 6px; background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--bottle-accent) 88%,black) 0 3px,var(--bottle-accent) 3px 7px); box-shadow:inset 0 7px rgba(255,255,255,.2),0 7px 12px rgba(31,31,22,.16); transition:background-color .7s ease,border-color .7s ease; }
        .rhythm-bottle__neck { position:absolute; top:-38px; left:50%; z-index:-2; width:36%; height:82px; transform:translateX(-50%); border:2px solid rgba(255,255,255,.78); border-bottom:0; border-radius:18px 18px 8px 8px; background:linear-gradient(90deg,rgba(255,255,255,.5),color-mix(in srgb,var(--bottle-wash) 30%,transparent),rgba(255,255,255,.56)); box-shadow:inset -9px 0 14px color-mix(in srgb,var(--bottle-accent) 11%,transparent); }
        .rhythm-bottle__milk { position:absolute; inset:13% 9px 9px; z-index:-2; overflow:hidden; border-radius:46px 46px 34px 34px; background:linear-gradient(90deg,color-mix(in srgb,var(--bottle-accent) 48%,white),color-mix(in srgb,var(--bottle-wash) 68%,white) 44%,color-mix(in srgb,var(--bottle-accent) 58%,white)); box-shadow:inset 18px 0 24px rgba(255,255,255,.28),inset -18px 0 26px color-mix(in srgb,var(--bottle-accent) 22%,transparent),inset 0 -24px 34px color-mix(in srgb,var(--bottle-accent) 28%,transparent); opacity:.96; transition:background .8s cubic-bezier(.22,1,.36,1),box-shadow .8s ease; }
        .rhythm-bottle__milk:before { content:''; position:absolute; left:3%; right:3%; top:-7px; height:18px; border:1px solid rgba(255,255,255,.72); border-radius:50%; background:color-mix(in srgb,var(--bottle-wash) 60%,white); box-shadow:0 5px 12px color-mix(in srgb,var(--bottle-accent) 22%,transparent),inset 0 3px rgba(255,255,255,.62); transition:background-color .8s ease; }
        .rhythm-bottle__milk:after { content:''; position:absolute; inset:4% 8% auto; height:54%; border-radius:50%; background:linear-gradient(110deg,rgba(255,255,255,.28),transparent 54%); filter:blur(5px); }
        .rhythm-bottle__shine { position:absolute; left:9%; top:9%; bottom:10%; z-index:3; width:10%; border-radius:999px; background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.06)); filter:blur(.5px); opacity:.76; pointer-events:none; }
        .rhythm-bottle__base { position:absolute; inset:auto 10% 2.5%; z-index:3; height:3%; border-radius:50%; border-bottom:2px solid rgba(255,255,255,.76); background:rgba(255,255,255,.12); box-shadow:0 4px 9px color-mix(in srgb,var(--bottle-accent) 18%,transparent); }
        @keyframes rhythm-marquee { to { transform: translateX(-50%); } }
        @keyframes rhythm-orbit { to { transform: rotate(360deg); } }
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
              <h2 className="rhythm-display text-[clamp(3.6rem,7vw,7rem)] font-semibold uppercase leading-[0.82]">Tìm chai<br />hợp gu.</h2>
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
