const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

console.log('[cms-api] API_BASE_URL:', API_BASE_URL);

// Types
export interface HeroImage {
  id?: string;
  _id?: string;
  title: string;
  titleColor?: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  description?: string;
  descriptionColor?: string;
  settings?: {
    backgroundColor?: string;
    backgroundSoft?: string;
    accentColor?: string;
    glowColor?: string;
  };
  isActive: boolean;
}

export interface Benefit {
  _id?: string;
  title: string;
  description: string;
  icon: string;
  imageUrl?: string;
  order: number;
  isActive: boolean;
}

export interface Review {
  _id?: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
  isActive: boolean;
  order: number;
}

export interface Product {
  _id?: string;
  slug?: string;
  name: string;
  subtitle?: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  images: Array<{ url: string; alt: string }>;
  icon?: string;
  sku?: string;
  stock?: number;
  rating?: number;
  isActive?: boolean;
  attributes?: {
    home?: {
      enabled?: boolean;
      order?: number;
      kicker?: string;
      note?: string;
      backgroundColor?: string;
      backgroundSoft?: string;
      accentColor?: string;
      textColor?: string;
    };
    [key: string]: unknown;
  };
}

// Hero Images API
export const heroImagesApi = {
  async getAll(): Promise<HeroImage[]> {
    const res = await fetch(`${API_BASE_URL}/api/hero-images`);
    if (!res.ok) throw new Error('Failed to fetch hero images');
    return res.json();
  },

  async getActive(): Promise<HeroImage[]> {
    const url = `${API_BASE_URL}/api/hero-images/active`;
    console.log('[cms-api] GET', url);
    const res = await fetch(url);
    console.log('[cms-api] Response status:', res.status, res.statusText);
    if (!res.ok) {
      const errorText = await res.text();
      console.error('[cms-api] Error response:', errorText);
      throw new Error(`Failed to fetch active hero images: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    console.log('[cms-api] Response data:', data);
    return data;
  },

  async getById(id: string): Promise<HeroImage> {
    const res = await fetch(`${API_BASE_URL}/api/hero-images/${id}`);
    if (!res.ok) throw new Error('Failed to fetch hero image');
    return res.json();
  },

  async create(data: Omit<HeroImage, '_id' | 'id'>): Promise<HeroImage> {
    const res = await fetch(`${API_BASE_URL}/api/hero-images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create hero image');
    return res.json();
  },

  async update(id: string, data: Partial<HeroImage>): Promise<HeroImage> {
    const res = await fetch(`${API_BASE_URL}/api/hero-images/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update hero image');
    return res.json();
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/hero-images/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete hero image');
  },
};

// Benefits API
export const benefitsApi = {
  async getAll(): Promise<Benefit[]> {
    const res = await fetch(`${API_BASE_URL}/api/benefits`);
    if (!res.ok) throw new Error('Failed to fetch benefits');
    return res.json();
  },

  async getById(id: string): Promise<Benefit> {
    const res = await fetch(`${API_BASE_URL}/api/benefits/${id}`);
    if (!res.ok) throw new Error('Failed to fetch benefit');
    return res.json();
  },

  async create(data: Omit<Benefit, '_id'>): Promise<Benefit> {
    const res = await fetch(`${API_BASE_URL}/api/benefits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create benefit');
    return res.json();
  },

  async update(id: string, data: Partial<Benefit>): Promise<Benefit> {
    const res = await fetch(`${API_BASE_URL}/api/benefits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update benefit');
    return res.json();
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/benefits/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete benefit');
  },
};

// Reviews API
export const reviewsApi = {
  async getAll(): Promise<Review[]> {
    const res = await fetch(`${API_BASE_URL}/api/reviews`);
    if (!res.ok) throw new Error('Failed to fetch reviews');
    return res.json();
  },

  async getById(id: string): Promise<Review> {
    const res = await fetch(`${API_BASE_URL}/api/reviews/${id}`);
    if (!res.ok) throw new Error('Failed to fetch review');
    return res.json();
  },

  async create(data: Omit<Review, '_id'>): Promise<Review> {
    const res = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create review');
    return res.json();
  },

  async update(id: string, data: Partial<Review>): Promise<Review> {
    const res = await fetch(`${API_BASE_URL}/api/reviews/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update review');
    return res.json();
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/reviews/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete review');
  },
};

// Products API (sử dụng existing)
export const productsApi = {
  async getAll(limit = 20): Promise<Product[]> {
    const res = await fetch(`${API_BASE_URL}/api/products?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  async getById(id: string): Promise<Product> {
    const res = await fetch(`${API_BASE_URL}/api/products/${id}`);
    if (!res.ok) throw new Error('Failed to fetch product');
    return res.json();
  },
};

// File Upload API
export const uploadApi = {
  async uploadSingle(file: File): Promise<{ filename: string; url: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE_URL}/api/upload/single`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload file');
    return res.json();
  },

  async uploadMultiple(files: File[]): Promise<{ filename: string; url: string }[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const res = await fetch(`${API_BASE_URL}/api/upload/multiple`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload files');
    return res.json();
  },
};
