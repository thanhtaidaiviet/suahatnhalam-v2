'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { productsApi, type Product } from '@/lib/api/cms-api';
import ProductCard from '@/components/molecules/ProductCard';
import type { Product as AppProduct } from '@/types';

export default function ProductsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    startScrollLeft: number;
    latestClientX: number;
    rafId: number | null;
    hasDragged: boolean;
    dragEndedAt: number;
  }>({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    latestClientX: 0,
    rafId: null,
    hasDragged: false,
    dragEndedAt: 0,
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const el = sectionRef.current;
    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
    };
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productsApi.getAll();
        const list: Product[] = Array.isArray(data) ? data : (data as unknown as { data?: Product[] })?.data || [];
        setProducts(list);
      } catch (error) {
        // console.error('Failed to load products:', error);
        // Fallback products
        const fallback: Product[] = [
          {
            name: 'Sữa Hạnh Nhân',
            description: 'Handmade từ hạnh nhân nguyên chất',
            price: 89000,
            originalPrice: 99000,
            icon: '🌰',
            discount: 10,
            images: [],
          },
          {
            name: 'Sữa Đậu Nành',
            description: 'Giàu protein tự nhiên, không GMO',
            price: 79000,
            originalPrice: 89000,
            icon: '🌾',
            discount: 11,
            images: [],
          },
          {
            name: 'Sữa Hạt Lươn',
            description: 'Kết hợp hạt lươn và gạo lứt',
            price: 99000,
            originalPrice: 119000,
            icon: '🥜',
            discount: 17,
            images: [],
          },
          {
            name: 'Sữa Dừa Non',
            description: 'Dừa non tươi, vị ngọt tự nhiên',
            price: 85000,
            originalPrice: 95000,
            icon: '🥥',
            discount: 10,
            images: [],
          },
          {
            name: 'Sữa Hạt Thông',
            description: 'Hạt thông thơm ngon, bổ dưỡng',
            price: 105000,
            originalPrice: 125000,
            icon: '🌲',
            discount: 16,
            images: [],
          },
        ];
        setProducts(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const attachDragHandlers = (el: HTMLDivElement | null) => {
    scrollerRef.current = el;
  };

  // Drag-to-scroll horizontally without breaking the click target on the cards.
  // Key idea: do NOT call setPointerCapture on pointerdown (it can re-target the
  // subsequent click event to the scroller and prevent the <Link> inside the card
  // from receiving the click). Only capture once we have detected a real drag.
  const DRAG_THRESHOLD_PX = 6;

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    // Only left mouse button (avoid hijacking right click); allow touch/pen.
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    dragStateRef.current.isDown = true;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.latestClientX = e.clientX;
    dragStateRef.current.startScrollLeft = el.scrollLeft;
    dragStateRef.current.hasDragged = false;
    dragStateRef.current.dragEndedAt = 0;
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragStateRef.current.isDown) return;
    const el = scrollerRef.current;
    if (!el) return;

    dragStateRef.current.latestClientX = e.clientX;
    const movedBy = Math.abs(
      dragStateRef.current.latestClientX - dragStateRef.current.startX,
    );

    // Promote to "real drag" only after passing the threshold. At that point
    // capture the pointer so we keep getting move/up events even if the cursor
    // leaves the scroller, and switch the scroller into the drag visual state.
    if (!dragStateRef.current.hasDragged && movedBy > DRAG_THRESHOLD_PX) {
      dragStateRef.current.hasDragged = true;
      el.classList.add('is-dragging');
      try {
        el.setPointerCapture?.(e.pointerId);
      } catch {
        // setPointerCapture may throw on some browsers if the pointer is no
        // longer active; safe to ignore.
      }
    }

    if (!dragStateRef.current.hasDragged) return;

    if (dragStateRef.current.rafId != null) return;
    dragStateRef.current.rafId = requestAnimationFrame(() => {
      dragStateRef.current.rafId = null;
      const dx = dragStateRef.current.latestClientX - dragStateRef.current.startX;
      el.scrollLeft = dragStateRef.current.startScrollLeft - dx;
    });
  };

  const endPointerDrag: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    const el = scrollerRef.current;
    if (dragStateRef.current.rafId != null) {
      cancelAnimationFrame(dragStateRef.current.rafId);
      dragStateRef.current.rafId = null;
    }
    if (dragStateRef.current.hasDragged) {
      dragStateRef.current.dragEndedAt = Date.now();
    }
    el?.classList.remove('is-dragging');
    if (el?.hasPointerCapture?.(e.pointerId)) {
      el.releasePointerCapture?.(e.pointerId);
    }
  };

  const onClickCapture: React.MouseEventHandler<HTMLDivElement> = (e) => {
    // Block the click that fires immediately after a drag-release so the user
    // does not accidentally navigate to a product detail page just by scrolling.
    const now = Date.now();
    const justFinishedDragging =
      dragStateRef.current.dragEndedAt > 0 &&
      now - dragStateRef.current.dragEndedAt < 300;

    if (justFinishedDragging) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.dragEndedAt = 0;
    }
  };

  const onWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta === 0) return;

    const atStart = el.scrollLeft <= 0;
    const atEnd = Math.ceil(el.scrollLeft + el.clientWidth) >= el.scrollWidth;
    const canScrollInDirection = (delta < 0 && !atStart) || (delta > 0 && !atEnd);

    if (!canScrollInDirection) return;

    e.preventDefault();
    el.scrollLeft += delta;
  };

  return (
    <section
      id="products"
      ref={sectionRef}
      className="w-full bg-gradient-to-b from-bg via-surface to-bg px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    >
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .section-title {
          animation: slideDown 0.8s ease-out;
        }

        .section-subtitle {
          animation: slideDown 0.8s ease-out 0.1s both;
        }

        .product-card {
          opacity: 0;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .product-card.visible {
          animation: fadeInUp 0.7s ease-out forwards;
        }

        .discount-badge {
          animation: slideDown 0.6s ease-out 0.2s both;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 space-y-3 text-center sm:mb-16 sm:space-y-4">
          <h2 className="section-title text-3xl sm:text-5xl lg:text-6xl font-light text-text">
            Sản phẩm
            <br />
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent font-light">
              nổi bật
            </span>
          </h2>
          <p className="section-subtitle mx-auto max-w-2xl text-sm font-light leading-relaxed text-text-muted sm:text-lg">
            Chọn lựa từ những loại sữa hạt handmade đặc biệt, được sản xuất tươi mỗi ngày
          </p>
        </div>

        <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.22em] text-text-muted sm:hidden">
          Luot ngang de xem them
        </p>

        {/* Products Grid */}
        {loading ? (
          <div
            className="featured-products-scroll cursor-grab active:cursor-grabbing select-none"
            ref={attachDragHandlers}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointerDrag}
            onPointerCancel={endPointerDrag}
            onPointerLeave={endPointerDrag}
            onWheel={onWheel}
            onClickCapture={onClickCapture}
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="featured-products-item overflow-hidden rounded-[1.5rem] border border-border bg-white sm:rounded-3xl">
                <div className="aspect-square bg-gradient-to-br from-surface to-primary-soft animate-pulse" />
                <div className="p-4 sm:p-5">
                  <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse mb-3" />
                  <div className="h-3 w-full bg-gray-100 rounded animate-pulse mb-2" />
                  <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse mb-5" />
                  <div className="h-10 w-full bg-gray-100 rounded-xl animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="featured-products-scroll cursor-grab active:cursor-grabbing select-none"
            ref={attachDragHandlers}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointerDrag}
            onPointerCancel={endPointerDrag}
            onPointerLeave={endPointerDrag}
            onWheel={onWheel}
            onClickCapture={onClickCapture}
          >
            {products.map((product, index) => {
              const key = product.slug || product._id || `${product.name}-${index}`;

              // Adapter so home can reuse the shared `ProductCard`
              const adapted: AppProduct = {
                _id: product._id || key,
                name: product.name,
                subtitle: (product as any).subtitle,
                slug: product.slug,
                description: product.description,
                price: product.price,
                originalPrice: product.originalPrice,
                discount: product.discount,
                images: (product.images || []).map((img) => ({
                  url: img.url,
                  alt: img.alt || product.name,
                })),
                image: product.images?.[0]?.url,
                categoryId: (product as any).categoryId || '',
                sku: (product as any).sku || '',
                stock: typeof (product as any).stock === 'number' ? (product as any).stock : 999,
                rating: product.rating,
                tags: (product as any).tags || [],
                isActive: typeof (product as any).isActive === 'boolean' ? (product as any).isActive : true,
                createdAt: (product as any).createdAt ? new Date((product as any).createdAt) : new Date(),
                updatedAt: (product as any).updatedAt ? new Date((product as any).updatedAt) : new Date(),
              };

              return (
                <div
                  key={key}
                  className={`featured-products-item product-card ${isVisible ? 'visible' : ''}`}
                  style={{
                    animationDelay: isVisible ? `${index * 0.06}s` : '0s',
                  }}
                >
                  <ProductCard product={adapted} />
                </div>
              );
            })}
          </div>
        )}

        {/* CTA Button */}
        <div className="mt-12 space-y-4 text-center sm:mt-20 sm:space-y-6">
          <Link
            href="/products"
            className="inline-block rounded-full border-2 border-primary px-8 py-3 text-sm font-medium text-primary transition-all duration-300 hover:scale-105 hover:bg-primary hover:text-[color:var(--bg)] sm:px-14 sm:py-4 sm:text-lg"
          >
            Xem tất cả sản phẩm
          </Link>
          <p className="text-text-muted font-light text-sm">
            20+ sản phẩm khác đang chờ bạn khám phá
          </p>
        </div>
      </div>
    </section>
  );
}
