'use client';

import React from 'react';
import CdnImage from '@/components/common/CdnImage';

/**
 * Responsive Product Image Component
 *
 * Features:
 * - Multiple image variants (main, thumbnail, alt views)
 * - Gallery with thumbnail selector
 * - Zoom on hover (desktop)
 * - Touch-friendly (mobile)
 * - Automatic WebP conversion
 *
 * @example
 * <ProductImage
 *   productId="laptop-001"
 *   productName="Premium Laptop"
 *   mainImage="product-laptop-001-main.webp"
 *   thumbnails={[
 *     "product-laptop-001-main.webp",
 *     "product-laptop-001-alt1.webp",
 *     "product-laptop-001-alt2.webp"
 *   ]}
 * />
 */

interface ProductImageProps {
  productId: string;
  productName: string;
  mainImage: string;
  thumbnails?: string[];
  alt?: string;
  className?: string;
  showThumbnails?: boolean;
}

export default function ProductImage({
  productId,
  productName,
  mainImage,
  thumbnails = [],
  alt,
  className = '',
  showThumbnails = true,
}: ProductImageProps) {
  const [selectedImage, setSelectedImage] = React.useState(mainImage);
  const [isZoomed, setIsZoomed] = React.useState(false);
  const imageContainerRef = React.useRef<HTMLDivElement>(null);

  // Handle mouse zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    if (isZoomed) {
      imageContainerRef.current.style.transformOrigin = `${xPercent}% ${yPercent}%`;
    }
  };

  const altText = alt || `${productName} - Image`;

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {/* Main Image Display */}
      <div
        ref={imageContainerRef}
        className={`relative w-full bg-[#F5F5F5] rounded-lg overflow-hidden transition-transform duration-300 ${
          isZoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
        }`}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        style={{
          aspectRatio: '1 / 1',
        }}
      >
        <CdnImage
          src={selectedImage}
          alt={altText}
          type="product"
          fill
          objectFit="contain"
          priority={true}
          quality={85}
        />
      </div>

      {/* Thumbnail Gallery */}
      {showThumbnails && (thumbnails.length > 0 || mainImage) && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {/* Main image thumbnail */}
          <button
            onClick={() => setSelectedImage(mainImage)}
            className={`relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${
              selectedImage === mainImage
                ? 'border-[#E73A7F] shadow-md'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            aria-label={`View main image of ${productName}`}
            aria-pressed={selectedImage === mainImage}
          >
            <CdnImage
              src={mainImage}
              alt="Main product image"
              type="thumbnail"
              fill
              objectFit="cover"
              quality={75}
            />
          </button>

          {/* Alt image thumbnails */}
          {thumbnails.map((thumbnail, index) => (
            <button
              key={`${productId}-thumb-${index}`}
              onClick={() => setSelectedImage(thumbnail)}
              className={`relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${
                selectedImage === thumbnail
                  ? 'border-[#E73A7F] shadow-md'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              aria-label={`View image ${index + 2} of ${productName}`}
              aria-pressed={selectedImage === thumbnail}
            >
              <CdnImage
                src={thumbnail}
                alt={`Product image ${index + 2}`}
                type="thumbnail"
                fill
                objectFit="cover"
                quality={75}
              />
            </button>
          ))}
        </div>
      )}

      {/* Info Text */}
      {thumbnails.length > 0 && (
        <p className="text-xs text-gray-500">
          Showing image {thumbnails.indexOf(selectedImage) + 2 || 1} of {thumbnails.length + 1}
        </p>
      )}
    </div>
  );
}
