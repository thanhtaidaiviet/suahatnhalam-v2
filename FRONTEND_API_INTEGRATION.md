/**
 * Frontend API Integration Guide
 * 
 * This file shows how to fetch and use the admin dashboard APIs
 * from various parts of your frontend application
 */

// ============================================
// 1. FETCHING PRODUCTS
// ============================================

/**
 * Example: Display products on homepage
 * 
 * Location: app/page.tsx or components/ProductsSection.tsx
 */
export async function getProductsExample() {
  // Fetch products from API
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`);
  const products = await response.json();

  // Map and display
  return products.map((product: any) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image, // Already a CDN URL from Cloudflare
    description: product.description,
  }));
}

/**
 * Alternative: Using SWR for live updates
 * 
 * Location: Any client component
 */
export function useProductsExample() {
  const { data: products, isLoading, error } = useSWR(
    '/api/products',
    (url) => fetch(url).then((r) => r.json())
  );

  return { products, isLoading, error };
}

// ============================================
// 2. FETCHING HERO CONTENT
// ============================================

/**
 * Example: Display hero section on homepage
 * 
 * Location: components/HeroSection.tsx
 */
export async function getHeroContentExample() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hero`);
  const hero = await response.json();

  return {
    title: hero.title,
    subtitle: hero.subtitle,
    backgroundImage: hero.backgroundImage, // CDN URL
    cta: hero.cta,
  };
}

// ============================================
// 3. CREATE API CLIENT
// ============================================

/**
 * Reusable API client for admin operations
 * 
 * Location: lib/api/admin-api.ts
 */

export class AdminAPI {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  // ===== PRODUCTS =====

  async getProducts() {
    const response = await fetch(`${this.baseUrl}/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  }

  async getProduct(id: string) {
    const response = await fetch(`${this.baseUrl}/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    return response.json();
  }

  async createProduct(data: {
    name: string;
    price: number;
    image: string;
    description?: string;
  }) {
    const response = await fetch(`${this.baseUrl}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create product');
    return response.json();
  }

  async updateProduct(
    id: string,
    data: {
      name?: string;
      price?: number;
      image?: string;
      description?: string;
    }
  ) {
    const response = await fetch(`${this.baseUrl}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update product');
    return response.json();
  }

  async deleteProduct(id: string) {
    const response = await fetch(`${this.baseUrl}/products/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete product');
    return response.json();
  }

  // ===== HERO CONTENT =====

  async getHero() {
    const response = await fetch(`${this.baseUrl}/hero`);
    if (!response.ok) throw new Error('Failed to fetch hero');
    return response.json();
  }

  async updateHero(data: {
    title?: string;
    subtitle?: string;
    backgroundImage?: string;
    cta?: string;
  }) {
    const response = await fetch(`${this.baseUrl}/hero`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update hero');
    return response.json();
  }

  // ===== FILE UPLOAD =====

  async uploadImage(file: File): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error('Failed to upload image');
    return response.json();
  }
}

// Usage example:
const api = new AdminAPI();

// Fetch products
const products = await api.getProducts();

// Create product
const newProduct = await api.createProduct({
  name: 'New Product',
  price: 29.99,
  image: 'https://example.com/image.jpg',
  description: 'Product description',
});

// Upload image first, then create product
const file = new File([...], 'image.jpg', { type: 'image/jpeg' });
const { url } = await api.uploadImage(file);
const product = await api.createProduct({
  name: 'New Product',
  price: 29.99,
  image: url,
});

// ============================================
// 4. USING IN COMPONENTS
// ============================================

/**
 * Example: Display products in a component
 */
import { useEffect, useState } from 'react';
import { AdminAPI } from '@/lib/api/admin-api';

export function ProductGallery() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const api = new AdminAPI();
    api
      .getProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-3 gap-4">
      {products.map((product) => (
        <div key={product.id} className="rounded-lg overflow-hidden shadow">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover"
          />
          <div className="p-4">
            <h3 className="font-semibold">{product.name}</h3>
            <p className="text-pink-600 font-bold">${product.price}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Example: Display and edit hero section
 */
export function HeroAdmin() {
  const [hero, setHero] = useState(null);

  useEffect(() => {
    const api = new AdminAPI();
    api.getHero().then(setHero);
  }, []);

  if (!hero) return <div>Loading...</div>;

  const handleUpdate = async (newTitle: string) => {
    const api = new AdminAPI();
    const updated = await api.updateHero({ title: newTitle });
    setHero(updated);
  };

  return (
    <div>
      <h1>{hero.title}</h1>
      <p>{hero.subtitle}</p>
      <button onClick={() => handleUpdate('New Title')}>
        Update Title
      </button>
    </div>
  );
}

// ============================================
// 5. ERROR HANDLING
// ============================================

export async function getProductsWithErrorHandling() {
  try {
    const response = await fetch('/api/products');

    if (!response.ok) {
      switch (response.status) {
        case 404:
          console.error('Products not found');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('Error fetching products');
      }
      return [];
    }

    return await response.json();
  } catch (error) {
    console.error('Network error:', error);
    return [];
  }
}

// ============================================
// 6. CACHING WITH SWR
// ============================================

import useSWR from 'swr';

const apiClient = new AdminAPI();

export function useProducts() {
  const { data, error, isLoading } = useSWR('/api/products', () =>
    apiClient.getProducts()
  );

  return {
    products: data || [],
    isLoading,
    error,
  };
}

export function useHero() {
  const { data, error, isLoading, mutate } = useSWR('/api/hero', () =>
    apiClient.getHero()
  );

  return {
    hero: data,
    isLoading,
    error,
    mutate, // Call to refresh data
  };
}

// Usage:
// const { products, isLoading } = useProducts();
// const { hero, mutate } = useHero();

// ============================================
// 7. NEXT.js SERVER COMPONENTS
// ============================================

/**
 * Fetch products in Server Component (faster, no loading state)
 * 
 * Location: components/ProductsList.tsx
 */
import { Suspense } from 'react';

async function ProductsContent() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
    cache: 'no-store', // Don't cache, always fresh
  });
  const products = await response.json();

  return (
    <div className="grid grid-cols-3 gap-4">
      {products.map((product: any) => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}

export function ProductsList() {
  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <ProductsContent />
    </Suspense>
  );
}

// ============================================
// 8. TYPESCRIPT TYPES
// ============================================

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Hero {
  title: string;
  subtitle: string;
  backgroundImage: string;
  cta: string;
  updatedAt?: string;
}

export interface UploadResponse {
  success: boolean;
  url: string;
  filename: string;
}
