'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getImageSizes, getCdnUrl } from '@/lib/utils/cdn-loader';

/**
 * Optimized CDN Image Component
 *
 * Features:
 * - Responsive images with proper srcSet
 * - Blur placeholder for LCP optimization
 * - Graceful fallback and error handling
 * - SEO-friendly alt text
 * - Automatic format conversion (WebP/AVIF)
 *
 * @example
 * <CdnImage
 *   src="products/laptop-001.webp"
 *   alt="Premium laptop computer"
 *   type="product"
 *   quality={80}
 *   priority={false}
 * />
 */

interface CdnImageProps {
  src: string;
  alt: string;
  type?: 'hero' | 'product' | 'thumbnail' | 'avatar' | 'banner' | 'icon';
  width?: number;
  height?: number;
  className?: string;
  quality?: number;
  priority?: boolean;
  fill?: boolean;
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  onLoad?: () => void;
  onError?: () => void;
  showPlaceholder?: boolean;
  fallbackEmoji?: string;
  sizes?: string;
}

export default function CdnImage({
  src,
  alt,
  type = 'product',
  width,
  height,
  className = '',
  quality = 80,
  priority = false,
  fill = false,
  objectFit = 'cover',
  onLoad,
  onError,
  showPlaceholder = true,
  fallbackEmoji = '🖼️',
  sizes,
}: CdnImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [blurDataUrl, setBlurDataUrl] = useState<string>('');

  // Generate blur placeholder on mount
  useEffect(() => {
    if (showPlaceholder && process.env.NEXT_PUBLIC_IMAGE_BLUR === 'true') {
      // Generate a simple color-based blur using canvas
      const canvas = document.createElement('canvas');
      canvas.width = 10;
      canvas.height = 10;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Use a gradient color based on image type
        const colors: Record<string, string> = {
          hero: '#FDF6F2',
          product: '#F5F5F5',
          thumbnail: '#E8E8E8',
          avatar: '#E0E0E0',
          banner: '#FDF6F2',
          icon: '#FFFFFF',
        };
        ctx.fillStyle = colors[type] || '#F5F5F5';
        ctx.fillRect(0, 0, 10, 10);
        setBlurDataUrl(canvas.toDataURL());
      }
    }
  }, [type, showPlaceholder]);

  // Handle image loading complete
  const handleLoadingComplete = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const imageUrl = src.startsWith('http') ? src : getCdnUrl(src);

  // Handle image loading error
  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
    console.warn(`[CdnImage] ❌ Failed to load image:`, { src, imageUrl, type });
    onError?.();
  };

  // If error or no src, show fallback
  if (hasError || !src) {
    console.warn(`[CdnImage] ⚠️ Image unavailable`, { hasError, hasSrc: !!src, src });
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-surface to-primary-soft ${className}`}
        style={{
          ...(width && height && !fill && { width, height }),
        }}
        role="img"
        aria-label={`Placeholder: ${alt}`}
      >
        <span className="text-4xl">{fallbackEmoji}</span>
      </div>
    );
  }

  const imageSizes = sizes || getImageSizes(type);
  
  console.log(`[CdnImage] 📸 Rendering image`, { src, imageUrl, type, fill });

  return (
    <div
      className={`relative ${className} overflow-hidden`}
      style={fill ? { width: '100%', height: '100%' } : {}}
    >
      <Image
        src={imageUrl}
        alt={alt}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        fill={fill}
        priority={priority}
        quality={quality}
        sizes={imageSizes}
        className={`transition-all duration-300 ${
          isLoading ? 'blur-md' : 'blur-0'
        }`}
        style={{
          objectFit: fill ? objectFit : undefined,
        }}
        placeholder={showPlaceholder && blurDataUrl ? 'blur' : 'empty'}
        blurDataURL={blurDataUrl}
        onLoadingComplete={handleLoadingComplete}
        onError={handleError}
        loading={priority ? 'eager' : 'lazy'}
      />

      {/* Loading skeleton/shimmer */}
      {isLoading && showPlaceholder && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/30 to-transparent"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
