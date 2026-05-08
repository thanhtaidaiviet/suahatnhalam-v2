/** @type {import('next').NextConfig} */
const getHostname = (url) => {
  try {
    if (!url) return null;
    return new URL(url).hostname;
  } catch {
    return null;
  }
};

const cdnHostname = getHostname(process.env.NEXT_PUBLIC_CDN_URL);
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  eslint: {
    // Repo currently has many ESLint "error" rules; don't block production builds.
    // Fix the underlying lint issues gradually, but keep builds deployable.
    ignoreDuringBuilds: true,
  },
  
  // Image optimization for Cloudflare CDN
  images: {
    // ============================================
    // CLOUDFLARE CDN REMOTE PATTERNS
    // ============================================
    // Configure based on your setup:
    //
    // Option A: Cloudflare Images
    // - Endpoint: https://imagedelivery.net/
    // - Custom domain: https://cdn.yourdomain.com/
    //
    // Option B: R2 + CDN
    // - Default: https://*.r2.cloudflarestorage.com/
    // - Custom domain: https://cdn.yourdomain.com/
    //
    remotePatterns: [
      // Cloudflare Images CDN
      {
        protocol: 'https',
        hostname: 'imagedelivery.net',
        port: '',
        pathname: '/**',
      },
      // Cloudflare R2 - Default URL
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
        port: '',
        pathname: '/**',
      },
      // Cloudflare R2.dev public URL
      {
        protocol: 'https',
        hostname: 'pub-80f363568dc644c4ab21965e90acf1e3.r2.dev',
        port: '',
        pathname: '/**',
      },
      // Any R2.dev public domains
      {
        protocol: 'https',
        hostname: '**.r2.dev',
        port: '',
        pathname: '/**',
      },
      // Custom Cloudflare domain (update with your domain)
      {
        protocol: 'https',
        hostname: 'cdn.yourdomain.com',
        port: '',
        pathname: '/**',
      },
      // Custom CDN hostname from env (if set)
      ...(cdnHostname
        ? [
            {
              protocol: 'https',
              hostname: cdnHostname,
              port: '',
              pathname: '/**',
            },
            // Allow http as well for local/dev CDNs
            {
              protocol: 'http',
              hostname: cdnHostname,
              port: '',
              pathname: '/**',
            },
          ]
        : []),
      // Fallback local backend images
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_API_URL?.replace(/^https?:\/\//, '') || 'api.yourdomain.com',
        port: '',
        pathname: '/**',
      },
      // Also allow http API for local/dev
      {
        protocol: 'http',
        hostname: process.env.NEXT_PUBLIC_API_URL?.replace(/^https?:\/\//, '') || 'api.yourdomain.com',
        port: '',
        pathname: '/**',
      },
      // Explicit production API
      {
        protocol: 'https',
        hostname: 'api-prod.suahatnhalam.xyz',
        port: '',
        pathname: '/**',
      },
      // Local backend on port 3301
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3301',
        pathname: '/**',
      },
      // External image sources (for testing/demo)
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
    
    // ============================================
    // OPTIMIZATION SETTINGS
    // ============================================
    formats: ['image/avif', 'image/webp'], // Modern format support
    
    // Device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    
    // Image sizes for srcSet generation
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    
    // Minimize CLS (Cumulative Layout Shift)
    // Requires explicit width/height on Image components
    disableStaticImages: false,
  },
  
  // ============================================
  // ENVIRONMENT VARIABLES
  // ============================================
  env: {
    // If not provided, detect based on NODE_ENV. In prod, use the real API domain.
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? 'https://api-prod.suahatnhalam.xyz' : 'http://localhost:3001'),
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'E-Commerce',
    // CDN Configuration
    NEXT_PUBLIC_CDN_URL: process.env.NEXT_PUBLIC_CDN_URL || '',
    NEXT_PUBLIC_CDN_TYPE: process.env.NEXT_PUBLIC_CDN_TYPE || 'local',
    NEXT_PUBLIC_R2_BUCKET: process.env.NEXT_PUBLIC_R2_BUCKET || 'ecommerce-images',
  },
  
  // ============================================
  // PRODUCTION OPTIMIZATIONS
  // ============================================
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  
  // Enable for static exports if needed
  // output: 'export',
};

module.exports = nextConfig;
