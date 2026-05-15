'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useCartStore } from '@/store/cart';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';
import { formatVnd } from '@/lib/utils/format-vnd';
import { toast } from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();

  const primaryImage = product.images?.[0];
  const imageUrl = primaryImage ? (typeof primaryImage === 'string' ? primaryImage : primaryImage.url) : null;
  const imageAlt = primaryImage ? (typeof primaryImage === 'string' ? product.name : primaryImage.alt || product.name) : product.name;
  const resolvedImageUrl = imageUrl ? resolveImageUrl(imageUrl) : '';
  const href = `/products/${product.slug || product._id}`;

  const preventNativeDrag: React.DragEventHandler = (e) => {
    e.preventDefault();
  };

  const handleAddToCart: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    // Stop the wrapping <Link> from navigating to the detail page
    // when the user only wants to add to cart.
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    toast.success('Đã thêm sản phẩm vào giỏ hàng!');
  };

  return (
    <Link
      href={href}
      aria-label={`Xem chi tiết ${product.name}`}
      className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:rounded-3xl"
      draggable={false}
      onDragStart={preventNativeDrag}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-bg shadow-sm transition-colors group-hover:border-primary sm:rounded-3xl sm:border-2">
        <div className="relative aspect-square overflow-hidden bg-surface">
          {typeof product.discount === 'number' && product.discount > 0 ? (
            <div className="absolute left-2 top-2 z-10 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase text-[color:var(--bg)] sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-[11px]">
              -{product.discount}%
            </div>
          ) : null}
          {resolvedImageUrl ? (
            <Image
              src={resolvedImageUrl}
              alt={imageAlt}
              fill
              className="object-cover pointer-events-none select-none"
              draggable={false}
              onDragStart={preventNativeDrag}
            />
          ) : (
            <div className="w-full h-full bg-surface" />
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-2.5 text-left sm:p-5 sm:text-center">
          <div>
            <h3 className="mb-1 text-[13px] font-semibold leading-snug text-text transition-colors line-clamp-2 group-hover:text-primary sm:mb-2 sm:text-lg">
              {product.name}
            </h3>
            {product.subtitle ? (
              <p className="mb-2 text-[11px] leading-snug text-text-muted line-clamp-2 sm:-mt-1 sm:mb-3 sm:text-sm">{product.subtitle}</p>
            ) : null}
            <div className="mb-2.5 flex flex-col items-start gap-0.5 sm:mb-4 sm:flex-row sm:items-center sm:justify-center sm:gap-2">
              <span className="text-[13px] font-bold text-primary sm:text-lg">
                {formatVnd(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-stone-400 line-through sm:text-sm">
                  {formatVnd(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="mt-auto w-full rounded-full border border-primary py-1.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-[color:var(--bg)] sm:border-2 sm:py-2.5 sm:text-base"
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </Link>
  );
}
