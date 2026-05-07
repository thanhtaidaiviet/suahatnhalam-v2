'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { productApi } from '@/lib/api/product-api';
import { useCartStore } from '@/store/cart';
import { Product } from '@/types';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';
import { formatVnd } from '@/lib/utils/format-vnd';
import { toast } from 'react-hot-toast';

export default function ProductDetailPage() {
  const params = useParams();
  const productSlug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { addItem } = useCartStore();

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await productApi.getById(productSlug);
      setProduct(data);
      setSelectedImageIndex(0);
    } catch (err) {
      setError('Failed to load product');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [productSlug]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      toast.success('Đã thêm sản phẩm vào giỏ hàng!');
    }
  };

  const images = useMemo(() => {
    if (!product) return [];
    const fromImages =
      product.images?.map((img) => ({
        url: resolveImageUrl(typeof img === 'string' ? img : img.url),
        alt: typeof img === 'string' ? product.name : img.alt || product.name,
      })) ?? [];

    const fallback = product.image ? [{ url: resolveImageUrl(product.image), alt: product.name }] : [];
    const merged = [...fromImages, ...fallback].filter((x) => Boolean(x.url));

    // de-dupe by URL, keep first alt
    const seen = new Set<string>();
    return merged.filter((x) => {
      if (seen.has(x.url)) return false;
      seen.add(x.url);
      return true;
    });
  }, [product]);

  const selectedImage = images[selectedImageIndex] || images[0] || null;

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-6">
        <div className="w-full max-w-xl">
          <div className="h-2 w-40 bg-primary/20 rounded-full mb-6 animate-pulse" />
          <div className="h-10 bg-surface border border-border rounded-2xl mb-4 animate-pulse" />
          <div className="h-6 bg-surface border border-border rounded-2xl mb-2 animate-pulse" />
          <div className="h-6 bg-surface border border-border rounded-2xl mb-8 animate-pulse" />
          <p className="text-text-muted tracking-wide text-sm">Đang tải sản phẩm…</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-red-800 tracking-wide text-sm">{error || 'Product not found'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text selection:bg-primary/15">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute top-20 -right-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

        <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-10 md:py-14">
          <nav className="text-sm text-text-muted mb-6 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-text transition-colors">
              Trang chủ
            </Link>
            <span className="text-text-muted/60">/</span>
            <Link href="/products" className="hover:text-text transition-colors">
              Sản phẩm
            </Link>
            <span className="text-text-muted/60">/</span>
            <span className="text-text line-clamp-1">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Gallery */}
            <section className="lg:col-span-7">
              <div className="bg-gradient-to-b from-surface to-bg border border-border rounded-3xl p-4 sm:p-6 shadow-sm">
                <div className="relative overflow-hidden rounded-2xl bg-surface border border-border">
                  <div className="relative aspect-square w-full">
                    {selectedImage ? (
                      <Image
                        src={selectedImage.url}
                        alt={selectedImage.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                        priority
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <span className="text-text-muted text-sm">Chưa có hình ảnh</span>
                      </div>
                    )}
                  </div>
                </div>

                {images.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                    {images.map((img, idx) => (
                      <button
                        key={`${img.url}-${idx}`}
                        type="button"
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border transition ${
                          idx === selectedImageIndex
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/60'
                        }`}
                        aria-label={`Xem ảnh ${idx + 1}`}
                        aria-pressed={idx === selectedImageIndex}
                      >
                        <Image src={img.url} alt={img.alt} fill className="object-cover" sizes="80px" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-border bg-bg/60 p-4">
                    <p className="text-xs text-text-muted">Tươi mới</p>
                    <p className="font-semibold mt-1">Làm trong ngày</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-bg/60 p-4">
                    <p className="text-xs text-text-muted">Giao nhanh</p>
                    <p className="font-semibold mt-1">Nội thành 2-4h</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Purchase panel */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-3xl border border-border bg-bg/70 backdrop-blur supports-[backdrop-filter]:bg-bg/55 shadow-sm p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                      {product.name}
                    </h1>
                    {product.subtitle ? (
                      <p className="text-text-muted mt-2 text-sm leading-relaxed">{product.subtitle}</p>
                    ) : null}
                    <p className="text-text-muted mt-2 text-sm">Tinh tuý từ thiên nhiên</p>
                  </div>

                  {product.stock > 0 ? (
                    <span className="inline-flex items-center rounded-full border border-emerald-200/60 bg-emerald-50/50 px-3 py-1 text-xs font-semibold text-emerald-800">
                      Còn hàng
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text-muted">
                      Hết hàng
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
                  <p className="text-primary font-extrabold text-2xl">{formatVnd(product.price)}</p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <p className="text-text-muted line-through">{formatVnd(product.originalPrice)}</p>
                  )}
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                      Giảm {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
                  <div className="flex text-[#D4AF37]">
                    {'★★★★★'.split('').map((star, i) => (
                      <span key={i} className={i < (product.rating || 5) ? 'opacity-100' : 'opacity-30'}>
                        {star}
                      </span>
                    ))}
                  </div>
                  <span className="ml-1">({product.rating || '5.0'})</span>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold">Số lượng</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-border rounded-2xl h-12 bg-bg w-40">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 text-text-muted hover:text-text transition h-full"
                        aria-label="Giảm số lượng"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full text-center bg-transparent focus:outline-none text-text font-semibold"
                        min={1}
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-4 text-text-muted hover:text-text transition h-full"
                        aria-label="Tăng số lượng"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={product.stock <= 0}
                      className={`flex-1 h-12 rounded-2xl transition font-semibold ${
                        product.stock > 0
                          ? 'bg-primary text-[color:var(--bg)] hover:bg-primary-hover shadow-sm'
                          : 'bg-surface text-text-muted cursor-not-allowed'
                      }`}
                    >
                      {product.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
                    </button>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="rounded-2xl border border-border bg-surface/50 p-4">
                    <p className="text-xs text-text-muted">Cam kết</p>
                    <p className="font-semibold mt-1">Không chất bảo quản</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Content */}
          <section className="mt-10 md:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div className="lg:col-span-8 rounded-3xl border border-border bg-bg/60 p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-semibold">Mô tả</h2>
              <div className="prose prose-sm sm:prose-base max-w-none mt-4 text-text-muted">
                <p>{product.description}</p>
              </div>

              {product.tags?.length ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {product.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-3xl border border-border bg-gradient-to-b from-surface to-bg p-6">
                <h3 className="font-semibold text-lg">Giao hàng & Đổi trả</h3>
                <ul className="mt-3 space-y-2 text-sm text-text-muted">
                  <li>Giao nội thành nhanh, đóng gói cẩn thận.</li>
                  <li>Hỗ trợ đổi trả nếu sản phẩm lỗi do vận chuyển.</li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
