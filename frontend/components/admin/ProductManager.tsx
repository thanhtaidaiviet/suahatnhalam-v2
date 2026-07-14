'use client';

/**
 * Admin Panel - Product Manager
 * 
 * Quản lý sản phẩm, upload hình ảnh lên Cloudflare R2
 */

import React, { useState, useEffect } from 'react';
import { getAdminToken } from '@/lib/auth';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';
import { useToast } from '@/lib/hooks/useToast';

type ProductImage = string | { url: string; alt?: string };

interface Product {
  _id?: string;
  id?: string;
  name: string;
  subtitle?: string;
  description: string;
  price: number;
  categoryId?: string;
  category?: string;
  images: ProductImage[];
   
  sku: string;
  stock: number;
  rating: number;
  reviews: number;
  isActive: boolean;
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
  createdAt: string;
  updatedAt: string;
}

interface Category {
  _id?: string;
  id?: string;
  name: string;
  slug?: string;
}

export default function ProductManager() {
  const { success, error } = useToast();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    subtitle: '',
    description: '',
    price: '',
    categoryId: '',
    sku: '',
    stock: '',
    homeEnabled: true,
    homeOrder: '0',
    homeKicker: '',
    homeNote: '',
    homeBackgroundColor: '#F2F0E4',
    homeBackgroundSoft: '#E6E8C7',
    homeAccentColor: '#7D7D23',
    homeTextColor: '#1F1F16',
  });

  const [editingAttributes, setEditingAttributes] = useState<Record<string, unknown>>({});

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const getImgSrc = (input?: string) => {
    const s = (input ?? '').trim();
    if (!s) return '';
    // Local previews (FileReader / ObjectURL) must be used as-is.
    if (s.startsWith('data:') || s.startsWith('blob:')) return s;
    return resolveImageUrl(s);
  };

  // Load products
  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  const loadCategories = async () => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      const data = await response.json();
      const list: Category[] = Array.isArray(data) ? data : data.data || [];
      setCategories(list);

      // Set default categoryId to first category uuid (if empty)
      if (!formData.categoryId && list.length > 0) {
        const firstId = list[0].id ?? list[0]._id ?? '';
        if (firstId) {
          setFormData((prev) => ({ ...prev, categoryId: firstId }));
        }
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
      error('Không thể tải danh mục.');
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const adminToken = getAdminToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/products`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('Failed to load products:', err);
      error('Không thể tải danh sách sản phẩm.');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;

    // Only 1 image is allowed. Selecting a new file will replace the previous one.
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl((event.target?.result as string) || '');
    };
    reader.readAsDataURL(file);
  };

  // Remove/clear selected image
  const clearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
  };

  // Handle input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (e.currentTarget instanceof HTMLInputElement && e.currentTarget.type === 'checkbox') {
      const checked = e.currentTarget.checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
      return;
    }
    if (name === 'price') {
      // Keep `price` as formatted VND string (e.g. "50.000")
      const digits = value.replace(/[^\d]/g, '');
      const normalized = digits.replace(/^0+/, '') || '';
      const formatted = normalized ? Number(normalized).toLocaleString('vi-VN') : '';
      setFormData((prev) => ({ ...prev, price: formatted }));
      return;
    }

    if (name === 'stock') {
      // Stock should be integer string (no decimals)
      const digits = value.replace(/[^\d]/g, '');
      setFormData((prev) => ({ ...prev, stock: digits }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle edit
  const handleEdit = (product: Product) => {
    const home = product.attributes?.home;
    setEditingId(product.id ?? product._id ?? null);
    setFormData({
      name: product.name || '',
      subtitle: product.subtitle || '',
      description: product.description || '',
      price: product.price ? Number(product.price).toLocaleString('vi-VN') : '',
      categoryId: product.categoryId || product.category || '',
      sku: product.sku || '',
      stock: product.stock ? product.stock.toString() : '',
      homeEnabled: home?.enabled !== false,
      homeOrder: String(home?.order ?? 0),
      homeKicker: home?.kicker || '',
      homeNote: home?.note || '',
      homeBackgroundColor: home?.backgroundColor || '#F2F0E4',
      homeBackgroundSoft: home?.backgroundSoft || '#E6E8C7',
      homeAccentColor: home?.accentColor || '#7D7D23',
      homeTextColor: home?.textColor || '#1F1F16',
    });
    setEditingAttributes(product.attributes || {});
    setImageFile(null);
    const first =
      (product.images || [])
        .map((img) => (typeof img === 'string' ? img : img.url))
        .find((u) => typeof u === 'string' && u.trim().length > 0) || '';
    setPreviewUrl(first);
    setShowForm(true);
  };

  // Reset form
  const handleResetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      subtitle: '',
      description: '',
      price: '',
      categoryId: categories?.[0]?.id ?? categories?.[0]?._id ?? '',
      sku: '',
      stock: '',
      homeEnabled: true,
      homeOrder: '0',
      homeKicker: '',
      homeNote: '',
      homeBackgroundColor: '#F2F0E4',
      homeBackgroundSoft: '#E6E8C7',
      homeAccentColor: '#7D7D23',
      homeTextColor: '#1F1F16',
    });
    setEditingAttributes({});
    setImageFile(null);
    setPreviewUrl('');
    setShowForm(false);
  };

  // Upload images to CDN
  const uploadImageToR2 = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/upload/single`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAdminToken()}`
        },
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      const cdnUrl: unknown =
        data?.cdnUrl ??
        data?.url ??
        data?.data?.cdnUrl ??
        data?.data?.url;

      if (typeof cdnUrl !== 'string' || cdnUrl.trim().length === 0) {
        console.error('Unexpected upload response shape:', data);
        throw new Error('Upload succeeded but no URL returned');
      }

      return cdnUrl.trim();
    } catch (err) {
      console.error('Upload image error:', err);
      throw err;
    }
  };

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      error('Vui lòng nhập tên sản phẩm.');
      return;
    }

    const numericPrice = Number(String(formData.price).replace(/[^\d]/g, ''));
    if (!numericPrice || numericPrice <= 0) {
      error('Vui lòng nhập giá hợp lệ.');
      return;
    }

    if (!imageFile && !previewUrl) {
      error('Vui lòng chọn 1 hình ảnh.');
      return;
    }

    const homeColors = [
      formData.homeBackgroundColor,
      formData.homeBackgroundSoft,
      formData.homeAccentColor,
      formData.homeTextColor,
    ];
    if (homeColors.some((color) => !/^#[0-9A-F]{6}$/i.test(color))) {
      error('Màu phần scroll phải có định dạng HEX, ví dụ #7D7D23.');
      return;
    }

    setUploading(true);

    try {
      // Upload new image if selected, otherwise keep existing URL
      let finalUrl = (previewUrl || '').trim();
      if (imageFile) {
        finalUrl = await uploadImageToR2(imageFile);
      }

      if (!finalUrl) {
        error('Vui lòng chọn 1 hình ảnh.');
        return;
      }

      const formattedImages = [{ url: finalUrl, alt: formData.name }];
      const previousHome = (editingAttributes.home || {}) as Record<string, unknown>;

      const productData = {
        name: formData.name,
        subtitle: formData.subtitle?.trim() || undefined,
        description: formData.description,
        price: numericPrice,
        categoryId: formData.categoryId || undefined,
        sku: formData.sku,
        stock: parseInt(formData.stock as string),
        images: formattedImages,
        isActive: true,
        attributes: {
          ...editingAttributes,
          home: {
            ...previousHome,
            enabled: formData.homeEnabled,
            order: Number(formData.homeOrder) || 0,
            kicker: formData.homeKicker.trim(),
            note: formData.homeNote.trim(),
            backgroundColor: formData.homeBackgroundColor,
            backgroundSoft: formData.homeBackgroundSoft,
            accentColor: formData.homeAccentColor,
            textColor: formData.homeTextColor,
          },
        },
      };

      if (editingId) {
        // Update
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || ''}/api/products/${editingId}`,
          {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${getAdminToken()}`
            },
            body: JSON.stringify(productData),
          }
        );

        if (!response.ok) throw new Error('Update failed');
        success('Cập nhật sản phẩm thành công!');
      } else {
        // Create
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || ''}/api/products`,
          {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${getAdminToken()}`
            },
            body: JSON.stringify(productData),
          }
        );

        if (!response.ok) throw new Error('Create failed');
        success('Thêm mới sản phẩm thành công!');
      }

      handleResetForm();
      loadProducts();
    } catch (err) {
      console.error('Submit error:', err);
      error(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) {
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || ''}/api/products/${id}`,
        { 
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${getAdminToken()}`
          }
        }
      );

      if (!response.ok) throw new Error('Delete failed');
      success('Xóa sản phẩm thành công!');
      loadProducts();
    } catch (err) {
      error('Xóa thất bại.');
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">📦 Quản Lý Sản Phẩm</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          {showForm ? '✕ Hủy' : '➕ Thêm Sản Phẩm'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">
            {editingId ? '✏️ Chỉnh Sửa Sản Phẩm' : '➕ Thêm Sản Phẩm Mới'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Grid form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium mb-1">Tên Sản Phẩm *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="VD: Sữa hạt hạnh nhân"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-sm font-medium mb-1">Sub title</label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleInputChange}
                  placeholder="VD: Handmade 100% - Không chất bảo quản"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* SKU */}
              <div>
                <label className="block text-sm font-medium mb-1">SKU</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  placeholder="VD: MILK-001"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium mb-1">Giá (đ) *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="VD: 50.000"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Stock */}
              <div>
                <label className="block text-sm font-medium mb-1">Số Lượng *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  placeholder="VD: 100"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-1">Danh Mục</label>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.length === 0 ? (
                    <option value="">(Chưa có danh mục)</option>
                  ) : (
                    categories.map((c) => {
                      const id = c.id ?? c._id ?? '';
                      return (
                        <option key={id} value={id}>
                          {c.name}
                        </option>
                      );
                    })
                  )}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">Mô Tả</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Mô tả chi tiết sản phẩm..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Images */}
            <div>
              <label className="block text-sm font-medium mb-2">Hình Ảnh Sản Phẩm</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <p className="text-xs text-gray-500 mt-1">
                ✓ Chỉ upload 1 hình | Kích thước khuyến nghị: 800x800 px (tỉ lệ 1:1) | Định dạng: JPG, PNG, WebP
              </p>
            </div>

            {/* Image previews */}
            {previewUrl && (
              <div>
                <label className="block text-sm font-medium mb-2">Preview Hình Ảnh</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative group">
                    <img
                      src={getImgSrc(previewUrl)}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity text-sm"
                    >
                      ✕ Xóa
                    </button>
                    <span className="absolute top-2 left-2 bg-green-600 text-white px-2 py-1 rounded text-xs">
                      Main
                    </span>
                  </div>
                </div>
              </div>
            )}

            <fieldset className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <legend className="px-2 text-sm font-semibold text-gray-800">Hiển thị trong phần sản phẩm cuộn ở trang Home</legend>
              <label className="mb-4 flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="homeEnabled"
                  checked={formData.homeEnabled}
                  onChange={handleInputChange}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Hiển thị sản phẩm này trong phần scroll
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Thứ tự</label>
                  <input
                    type="number"
                    name="homeOrder"
                    value={formData.homeOrder}
                    onChange={handleInputChange}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Nhãn nhỏ</label>
                  <input
                    type="text"
                    name="homeKicker"
                    value={formData.homeKicker}
                    onChange={handleInputChange}
                    placeholder="VD: 07:15 / Khởi động"
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Ghi chú cuối</label>
                  <input
                    type="text"
                    name="homeNote"
                    value={formData.homeNote}
                    onChange={handleInputChange}
                    placeholder="VD: Êm · thanh · dễ uống"
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[
                  ['homeBackgroundColor', 'Màu nền', '#F2F0E4'],
                  ['homeBackgroundSoft', 'Màu nền vùng ảnh', '#E6E8C7'],
                  ['homeAccentColor', 'Màu nhấn', '#7D7D23'],
                  ['homeTextColor', 'Màu chữ', '#1F1F16'],
                ].map(([name, label, fallback]) => {
                  const key = name as 'homeBackgroundColor' | 'homeBackgroundSoft' | 'homeAccentColor' | 'homeTextColor';
                  return (
                    <div key={name}>
                      <label className="mb-1 block text-sm font-medium">{label}</label>
                      <div className="flex gap-2">
                        <input type="color" name={name} value={formData[key]} onChange={handleInputChange} className="h-10 w-12 cursor-pointer rounded border border-gray-300 p-1" />
                        <input type="text" name={name} value={formData[key]} onChange={handleInputChange} className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-2 font-mono text-sm uppercase" />
                      </div>
                      <button type="button" onClick={() => setFormData((prev) => ({ ...prev, [key]: fallback }))} className="mt-1 text-xs text-blue-600 hover:underline">Mặc định</button>
                    </div>
                  );
                })}
              </div>
              <div
                className="mt-4 grid min-h-24 place-items-center rounded-lg border border-black/10 p-4 text-center"
                style={{ background: `linear-gradient(135deg, ${formData.homeBackgroundColor}, ${formData.homeBackgroundSoft})`, color: formData.homeTextColor }}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: formData.homeAccentColor }}>{formData.homeKicker || 'Nhãn nhỏ sản phẩm'}</p>
                  <strong className="mt-2 block text-xl uppercase">{formData.name || 'Tên sản phẩm'}</strong>
                </div>
              </div>
            </fieldset>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={uploading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {uploading ? '⏳ Đang Xử Lý...' : editingId ? '💾 Cập Nhật' : '➕ Thêm Mới'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-6 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                  ✕ Hủy
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Product List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">📋 Danh Sách Sản Phẩm</h3>

        {loading ? (
          <p className="text-center text-gray-500">⏳ Đang tải...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500">Chưa có sản phẩm nào</p>
        ) : (
          <div className="space-y-4">
            {products.map((product) => (
              <div key={(product.id ?? product._id) as string} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {/* Image */}
                  <div className="md:col-span-1">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={typeof product.images[0] === 'string' ? getImgSrc(product.images[0]) : getImgSrc(product.images[0].url)}
                        alt={product.name}
                        className="w-full h-32 object-cover rounded"
                      />
                    ) : (
                      <div className="w-full h-32 rounded bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="md:col-span-3">
                    <h4 className="font-semibold text-lg">{product.name}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-600">
                      <span>💰 {product.price.toLocaleString('vi-VN')}đ</span>
                      <span>📦 Kho: {product.stock}</span>
                      <span>⭐ {product.rating}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {product.images?.length || 0} hình | ID: {String(product.id ?? product._id ?? '').slice(0, 8)}...
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="md:col-span-1 flex flex-col gap-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete((product.id ?? product._id) as string)}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
