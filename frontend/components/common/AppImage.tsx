'use client';

import { useState } from 'react';
import Image from 'next/image';

interface AppImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fallback?: string; // emoji or placeholder
  priority?: boolean;
  fill?: boolean;
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
}

export default function AppImage({
  src,
  alt,
  width,
  height,
  className = '',
  fallback = '🖼️',
  priority = false,
  fill = false,
  objectFit = 'cover',
}: AppImageProps) {
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if src is a valid image URL or emoji
  const isEmoji = !src.startsWith('http') && !src.startsWith('/');

  if (isError || !src || isEmoji) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-surface to-primary-soft ${className}`}
        style={{
          ...(width && height && !fill && { minWidth: width, minHeight: height }),
        }}
      >
        <span className="text-4xl">{fallback}</span>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={fill ? { width: '100%', height: '100%' } : {}}>
      <Image
        src={src}
        alt={alt}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        fill={fill}
        priority={priority}
        className={`${isLoading ? 'blur-md' : 'blur-0'} transition-all duration-300`}
        style={{
          objectFit: fill ? objectFit : undefined,
        }}
        onLoadingComplete={() => setIsLoading(false)}
        onError={() => setIsError(true)}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-br from-surface to-primary-soft animate-pulse" />
      )}
    </div>
  );
}
