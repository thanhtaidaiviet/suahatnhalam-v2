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
      className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-3xl"
      draggable={false}
      onDragStart={preventNativeDrag}
    >
      <div className="bg-bg rounded-3xl overflow-hidden shadow-sm transition-colors border-2 border-border/80 group-hover:border-primary h-full flex flex-col">
        <div className="relative aspect-square bg-surface overflow-hidden">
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

        <div className="p-5 text-center flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-text mb-2 group-hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h3>
            {product.subtitle ? (
              <p className="text-sm text-text-muted -mt-1 mb-3 line-clamp-2">{product.subtitle}</p>
            ) : null}
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-primary font-bold text-lg">
                {formatVnd(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-stone-400 line-through text-sm">
                  {formatVnd(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-2.5 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-[color:var(--bg)] transition-colors font-semibold mt-auto"
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </Link>
  );
}
