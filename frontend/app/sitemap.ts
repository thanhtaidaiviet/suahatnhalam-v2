import { MetadataRoute } from 'next';
import { productsApi } from '@/lib/api/cms-api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://suahatnhalam.xyz';

  // 1. Static pages
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  // 2. Dynamic product detail pages from backend API
  let productUrls: MetadataRoute.Sitemap = [];
  try {
    const data = await productsApi.getAll(100);
    const products = Array.isArray(data) ? data : (data as any)?.data || [];
    
    productUrls = products
      .filter((product: any) => product.slug || product._id)
      .map((product: any) => ({
        url: `${baseUrl}/products/${product.slug || product._id}`,
        lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));
  } catch (error) {
    console.error('[Sitemap] Failed to fetch products for sitemap:', error);
  }

  return [...staticUrls, ...productUrls];
}
