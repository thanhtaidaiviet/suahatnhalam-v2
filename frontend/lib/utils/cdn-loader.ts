/**
 * CDN Image Loader
 *
 * Utility functions for working with Cloudflare CDN images
 * Supports both Cloudflare Images and R2 + custom domain
 *
 * Usage:
 * - getImageUrl(): Convert relative paths to CDN URLs
 * - generateImageSources(): Create responsive srcSet
 * - optimizeImagePath(): Add optimization parameters
 */

interface ImageLoaderProps {
  src: string;
  width: number;
}

interface OptimizeOptions {
  quality?: number;
  format?: 'webp' | 'avif' | 'jpg' | 'png';
  resize?: boolean;
  blur?: number;
}

/**
 * Custom Next.js image loader for Cloudflare CDN
 * @see https://nextjs.org/docs/app/api-reference/components/image#loader
 */
export const cloudflareImageLoader = (
  { src, width }: ImageLoaderProps,
  cdnUrl: string = process.env.NEXT_PUBLIC_CDN_URL || '',
  cdnType: string = process.env.NEXT_PUBLIC_CDN_TYPE || 'r2'
): string => {
  // Replace local paths with CDN URL
  const normalizedSrc = src.replace(/^\/images\//, '');

  if (cdnType === 'cloudflare-images') {
    // Cloudflare Images: Use format URL
    // https://developers.cloudflare.com/images/transform-images/
    return `${cdnUrl}/cdn-cgi/image/format=auto,quality=80,width=${width}/${normalizedSrc}`;
  }

  // R2 or custom domain: append as query parameters
  const quality = process.env.NEXT_PUBLIC_IMAGE_QUALITY || '80';
  const params = new URLSearchParams({
    w: width.toString(),
    q: quality,
    f: 'auto', // auto format (webp, avif, jpg)
  });

  return `${cdnUrl}/${normalizedSrc}?${params.toString()}`;
};

/**
 * Generate a full CDN URL from a relative path
 * @example getCdnUrl('products/laptop-001.webp') -> 'https://cdn.yourdomain.com/products/laptop-001.webp'
 */
export const getCdnUrl = (path: string): string => {
  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL || '';
  const normalizedPath = path.replace(/^\/images\//, '').replace(/^\//, '');
  return `${cdnUrl}/${normalizedPath}`;
};

/**
 * Get image URL with optional optimization parameters
 */
export const getOptimizedImageUrl = (
  path: string,
  options: OptimizeOptions = {}
): string => {
  const {
    quality = 80,
    format = 'auto',
    resize = true,
    blur = 0,
  } = options;

  const cdnUrl = getCdnUrl(path);
  const cdnType = process.env.NEXT_PUBLIC_CDN_TYPE || 'r2';

  if (cdnType === 'cloudflare-images') {
    // Cloudflare Images transformation format
    const transforms = [
      `format=${format}`,
      `quality=${quality}`,
      blur > 0 ? `blur=${blur}` : '',
    ]
      .filter(Boolean)
      .join(',');

    return `${cdnUrl}/cdn-cgi/image/${transforms}`;
  }

  // R2: use query parameters
  const params = new URLSearchParams({
    q: quality.toString(),
    f: format,
    ...(blur > 0 && { blur: blur.toString() }),
  });

  return `${cdnUrl}?${params.toString()}`;
};

/**
 * Generate responsive image srcSet for Next.js Image component
 * @example
 * const srcSet = generateResponsiveSrcSet('products/laptop-001.webp');
 * // Returns: "... 640w, ... 1280w, ..."
 */
export const generateResponsiveSrcSet = (
  path: string,
  sizes: number[] = [640, 1280, 1920]
): string => {
  return sizes
    .map((size) => `${getOptimizedImageUrl(path, { quality: 80 }).split('?')[0]}?w=${size} ${size}w`)
    .join(', ');
};

/**
 * Generate sizes attribute for responsive images
 * Helps browser choose appropriate image size
 */
export const getImageSizes = (type: 'hero' | 'product' | 'thumbnail' | 'avatar' | 'banner' | 'icon' | 'full'): string => {
  const sizeMap: Record<string, string> = {
    hero: '(max-width: 640px) 100vw, (max-width: 1024px) 95vw, 1920px',
    product: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 400px',
    thumbnail: '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px',
    avatar: '(max-width: 640px) 48px, 64px',
    banner: '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px',
    icon: '(max-width: 640px) 32px, 48px',
    full: '100vw',
  };

  return sizeMap[type] || sizeMap.product;
};

/**
 * Validate if URL is a valid CDN URL
 */
export const isCdnUrl = (url: string): boolean => {
  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL || '';
  return url.startsWith(cdnUrl) || url.includes('r2.cloudflarestorage.com') || url.includes('imagedelivery.net');
};

/**
 * Convert local image path to CDN path
 * @example convertToLocalCdnPath('/images/products/laptop.jpg') -> 'products/laptop.webp'
 */
export const convertToLocalCdnPath = (path: string): string => {
  // Remove /images/ prefix
  let normalized = path.replace(/^\/images\//, '');

  // Convert to webp if applicable
  if (!normalized.endsWith('.svg') && !normalized.endsWith('.gif')) {
    normalized = normalized.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  }

  return normalized;
};

/**
 * Format file size in human-readable format
 * Useful for bandwidth monitoring
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export default {
  cloudflareImageLoader,
  getCdnUrl,
  getOptimizedImageUrl,
  generateResponsiveSrcSet,
  getImageSizes,
  isCdnUrl,
  convertToLocalCdnPath,
  formatFileSize,
};
