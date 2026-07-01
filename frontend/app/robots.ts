import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://suahatnhalam.xyz';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/admin/',
        '/api/',
        '/_next/',
        '/static/',
        '/cart',
        '/checkout',
        '/orders',
        '/profile',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
