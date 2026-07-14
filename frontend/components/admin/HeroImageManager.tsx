'use client';

/**
 * Admin Panel - Hero Images Manager
 * 
 * Cho phép admin upload/edit/delete hình Hero
 * Các hình được lưu trên Cloudflare R2
 */

import React, { useState, useEffect } from 'react';
import { heroImagesApi, type HeroImage } from '@/lib/api/cms-api';
import { resolveImageUrl } from '@/lib/utils/resolve-image-url';
import { useToast } from '@/lib/hooks/useToast';

export default function HeroImageManager() {
  const { success, error } = useToast();
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    titleColor: '',
    imageUrl: '',
    mobileImageUrl: '',
    description: '',
    descriptionColor: '',
    backgroundColor: '',
    accentColor: '',
    isActive: false,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [mobileImageFile, setMobileImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [mobilePreviewUrl, setMobilePreviewUrl] = useState<string>('');

  const getHeroId = (image: HeroImage) => image._id ?? image.id ?? undefined;

  const getImgSrc = (input?: string) => {
    const s = (input ?? '').trim();
    if (!s) return '';
    // Local previews (FileReader / ObjectURL) must be used as-is.
    if (s.startsWith('data:') || s.startsWith('blob:')) return s;
    return resolveImageUrl(s);
  };

  // Load all hero images
  useEffect(() => {
    loadHeroImages();
  }, []);

  const loadHeroImages = async () => {
    try {
      setLoading(true);
      const images = await heroImagesApi.getAll();
      setHeroImages(images);
    } catch (err) {
      console.error('Failed to load hero images:', err);
      error('Không thể tải danh sách hình.');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'desktop' | 'mobile' = 'desktop'
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (target === 'mobile') {
        setMobileImageFile(file);
      } else {
        setImageFile(file);
      }
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        if (target === 'mobile') {
          setMobilePreviewUrl(event.target?.result as string);
        } else {
          setPreviewUrl(event.target?.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadHeroImage = async (file: File): Promise<string> => {
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    const uploadResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || ''}/api/upload/single`,
      {
        method: 'POST',
        body: uploadFormData,
      }
    );

    if (!uploadResponse.ok) {
      const errorData = await uploadResponse.json();
      throw new Error(
        errorData.message ||
          errorData.error ||
          'Upload file failed'
      );
    }

    const uploadData = await uploadResponse.json();
    return uploadData.cdnUrl || uploadData.url;
  };

  // Handle form input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const key = target.name as keyof typeof formData;
    const nextValue =
      target instanceof HTMLInputElement && target.type === 'checkbox'
        ? target.checked
        : target.value;

    setFormData((prev) => ({
      ...prev,
      [key]: nextValue as (typeof prev)[typeof key],
    }));
  };

  // Handle edit
  const handleEdit = (image: HeroImage) => {
    setEditingId(getHeroId(image) || null);
    setFormData({
      title: image.title,
      titleColor: image.titleColor || '',
      imageUrl: image.imageUrl,
      mobileImageUrl: image.mobileImageUrl || '',
      description: image.description || '',
      descriptionColor: image.descriptionColor || '',
      backgroundColor: image.backgroundColor || '',
      accentColor: image.accentColor || '',
      isActive: image.isActive,
    });
    setImageFile(null);
    setMobileImageFile(null);
    setPreviewUrl(image.imageUrl);
    setMobilePreviewUrl(image.mobileImageUrl || '');
  };

  // Handle reset form
  const handleResetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      titleColor: '',
      imageUrl: '',
      mobileImageUrl: '',
      description: '',
      descriptionColor: '',
      backgroundColor: '',
      accentColor: '',
      isActive: true, // 🔥 Default = true để upload mới tự động hiển thị
    });
    setImageFile(null);
    setMobileImageFile(null);
    setPreviewUrl('');
    setMobilePreviewUrl('');
  };

  // Handle submit (create or update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      error('Vui lòng nhập tiêu đề.');
      return;
    }

    // Kiểm tra validation
    const isCreating = !editingId;
    const hasExistingImage = formData.imageUrl && formData.imageUrl.startsWith('http');
    const hasNewFile = !!imageFile;

    if (isCreating && !hasNewFile) {
      error('Thêm mới phải chọn hình ảnh.');
      return;
    }

    if (!isCreating && !hasNewFile && !hasExistingImage) {
      error('Vui lòng chọn hình ảnh hoặc upload hình mới.');
      return;
    }

    setUploading(true);

    try {
      // Upload file nếu có
      let imageUrl = formData.imageUrl;
      if (imageFile) {
        console.log('Uploading new file:', imageFile.name);
        imageUrl = await uploadHeroImage(imageFile);
        console.log('Desktop upload response:', imageUrl);
      }

      let mobileImageUrl = formData.mobileImageUrl.trim();
      if (mobileImageFile) {
        console.log('Uploading new mobile file:', mobileImageFile.name);
        mobileImageUrl = await uploadHeroImage(mobileImageFile);
        console.log('Mobile upload response:', mobileImageUrl);
      }

      if (!imageUrl || !imageUrl.startsWith('http')) {
        error('URL hình ảnh không hợp lệ. Vui lòng upload lại.');
        return;
      }

      if (mobileImageUrl && !mobileImageUrl.startsWith('http')) {
        error('URL hình mobile không hợp lệ. Vui lòng upload lại.');
        return;
      }

      const dataToSubmit = {
        title: formData.title,
        titleColor: formData.titleColor?.trim() ? formData.titleColor.trim() : undefined,
        imageUrl,
        mobileImageUrl: mobileImageUrl || null,
        description: formData.description,
        descriptionColor: formData.descriptionColor?.trim()
          ? formData.descriptionColor.trim()
          : undefined,
        backgroundColor: formData.backgroundColor?.trim()
          ? formData.backgroundColor.trim()
          : undefined,
        accentColor: formData.accentColor?.trim()
          ? formData.accentColor.trim()
          : undefined,
        isActive: formData.isActive,
      };

      // Create or update
      if (editingId) {
        await heroImagesApi.update(editingId, dataToSubmit);
        success('Cập nhật thành công!');
      } else {
        await heroImagesApi.create(dataToSubmit);
        success('Thêm mới thành công!');
      }

      handleResetForm();
      loadHeroImages();
    } catch (err) {
      console.error('Submit error:', err);
      error(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Bạn chắc chắn muốn xóa?')) {
      return;
    }

    try {
      await heroImagesApi.delete(id);
      success('Xóa thành công!');
      loadHeroImages();
    } catch (err) {
      console.error('Delete error:', err);
      error('Xóa thất bại.');
    }
  };

  // Handle set active
  const handleSetActive = async (id: string) => {
    try {
      await heroImagesApi.update(id, { isActive: true });
      loadHeroImages();
      success('Đã kích hoạt hình.');
    } catch (err) {
      console.error('Error:', err);
      error('Kích hoạt thất bại.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">📸 Quản Lý Hero Section</h1>

      {/* Form upload/edit */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? '✏️ Chỉnh Sửa' : '➕ Thêm Hình Mới'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-1">Tiêu Đề</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="VD: Hè 2024 Giảm Giá 50%"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Title color */}
          <div>
            <label className="block text-sm font-medium mb-1">Màu Chữ Tiêu Đề (tuỳ chọn)</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.titleColor?.trim() ? formData.titleColor : '#ffffff'}
                onChange={(e) => setFormData((prev) => ({ ...prev, titleColor: e.target.value }))}
                className="h-10 w-12 p-0 border border-gray-300 rounded"
                aria-label="Chọn màu chữ tiêu đề"
              />
              <input
                type="text"
                name="titleColor"
                value={formData.titleColor}
                onChange={handleInputChange}
                placeholder="VD: #ffffff"
                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Để trống để dùng màu mặc định theo theme.
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Mô Tả</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Mô tả chi tiết..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description color */}
          <div>
            <label className="block text-sm font-medium mb-1">Màu Chữ Nội Dung (tuỳ chọn)</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.descriptionColor?.trim() ? formData.descriptionColor : '#9ca3af'}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, descriptionColor: e.target.value }))
                }
                className="h-10 w-12 p-0 border border-gray-300 rounded"
                aria-label="Chọn màu chữ nội dung"
              />
              <input
                type="text"
                name="descriptionColor"
                value={formData.descriptionColor}
                onChange={handleInputChange}
                placeholder="VD: #9ca3af"
                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Để trống để dùng màu mặc định theo theme.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Màu Nền Hero</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.backgroundColor?.trim() || '#fbfaf3'}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, backgroundColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded border border-gray-300 p-0"
                  aria-label="Chọn màu nền hero"
                />
                <input
                  type="text"
                  name="backgroundColor"
                  value={formData.backgroundColor}
                  onChange={handleInputChange}
                  placeholder="#fbfaf3"
                  className="flex-1 rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Màu Điểm Nhấn</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.accentColor?.trim() || '#7d7d23'}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, accentColor: e.target.value }))
                  }
                  className="h-10 w-12 rounded border border-gray-300 p-0"
                  aria-label="Chọn màu điểm nhấn hero"
                />
                <input
                  type="text"
                  name="accentColor"
                  value={formData.accentColor}
                  onChange={handleInputChange}
                  placeholder="#7d7d23"
                  className="flex-1 rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* File upload */}
          <div>
            <label className="block text-sm font-medium mb-1">Hình Ảnh (Upload hoặc Paste CDN URL)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'desktop')}
              className="w-full px-3 py-2 border border-gray-300 rounded mb-2"
            />
            <p className="text-xs text-gray-500 mb-2">
              ✓ Khuyến nghị: ảnh chai/sản phẩm nền trong suốt, PNG hoặc WebP, khoảng 1200x1600 px (tối đa 50MB)
            </p>
            
            {/* Manual CDN URL input - fallback option */}
            <input
              type="text"
              placeholder="Hoặc paste CDN URL trực tiếp (VD: https://9b20d71735ec8e...)"
              value={formData.imageUrl}
              onChange={(e) => {
                if (!imageFile) { // Only allow manual entry if no file selected
                  setFormData(prev => ({ ...prev, imageUrl: e.target.value }));
                  setPreviewUrl(e.target.value);
                }
              }}
              disabled={!!imageFile}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"
            />
            <p className="text-xs text-gray-400 mt-1">
              💡 Paste CDN URL nếu file upload gặp lỗi
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Hình mobile (tùy chọn)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'mobile')}
              className="w-full px-3 py-2 border border-gray-300 rounded mb-2"
            />
            <p className="text-xs text-gray-500 mb-2">
              Khuyến nghị mobile: 1200x1200 px (tỉ lệ 1:1). Nếu bỏ trống, mobile sẽ dùng lại hình desktop.
            </p>

            <input
              type="text"
              placeholder="Hoặc paste CDN URL hình mobile"
              value={formData.mobileImageUrl}
              onChange={(e) => {
                if (!mobileImageFile) {
                  setFormData((prev) => ({ ...prev, mobileImageUrl: e.target.value }));
                  setMobilePreviewUrl(e.target.value);
                }
              }}
              disabled={!!mobileImageFile}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm disabled:bg-gray-100"
            />
            <p className="text-xs text-gray-400 mt-1">
              Ảnh vuông 1:1 thường lên mobile đẹp hơn vì không bị crop ngang quá nhiều.
            </p>
          </div>

          {/* Preview */}
          {(previewUrl || mobilePreviewUrl) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {previewUrl && (
                <div>
                  <label className="block text-sm font-medium mb-2">Preview desktop</label>
                  <img
                    src={getImgSrc(previewUrl)}
                    alt="Preview desktop"
                    className="w-full aspect-[21/9] object-cover rounded"
                  />
                </div>
              )}
              {mobilePreviewUrl && (
                <div>
                  <label className="block text-sm font-medium mb-2">Preview mobile 1:1</label>
                  <img
                    src={getImgSrc(mobilePreviewUrl)}
                    alt="Preview mobile"
                    className="w-full max-w-sm aspect-square object-cover rounded"
                  />
                </div>
              )}
            </div>
          )}

          {/* Active checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleInputChange}
              className="w-4 h-4"
            />
            <label className="text-sm font-medium">
              ✅ Kích Hoạt (Hiển Thị Trên Trang Chủ)
            </label>
          </div>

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

      {/* List hero images */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">📋 Danh Sách Hình Hero</h2>

        {loading ? (
          <p className="text-center text-gray-500">⏳ Đang tải...</p>
        ) : heroImages.length === 0 ? (
          <p className="text-center text-gray-500">Chưa có hình nào. Thêm mới để bắt đầu!</p>
        ) : (
          <div className="space-y-4">
            {heroImages.map((image) => (
              (() => {
                const heroId = getHeroId(image);
                return (
              <div
                key={heroId || image.imageUrl || image.title}
                className={`border-2 rounded-lg p-4 ${
                  image.isActive ? 'border-green-500 bg-green-50' : 'border-gray-300'
                } ${!image.isActive ? 'cursor-pointer hover:border-green-400 hover:bg-green-50/40 transition-colors' : ''}`}
                onClick={() => {
                  if (!image.isActive && heroId) handleSetActive(heroId);
                }}
                role={!image.isActive ? 'button' : undefined}
                tabIndex={!image.isActive ? 0 : undefined}
                onKeyDown={(e) => {
                  if (!image.isActive && heroId && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleSetActive(heroId);
                  }
                }}
                title={!image.isActive ? 'Click để kích hoạt' : undefined}
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Image */}
                  <div className="md:col-span-1">
                    {image.imageUrl ? (
                      <div className="space-y-2">
                        <div>
                          <p className="mb-1 text-xs font-medium text-gray-500">Desktop 21:9</p>
                          <img
                            src={getImgSrc(image.imageUrl)}
                            alt={image.title}
                            className="w-full h-24 object-cover rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" fill="%23999" font-size="12"%3EInvalid URL%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>
                        {image.mobileImageUrl ? (
                          <div>
                            <p className="mb-1 text-xs font-medium text-gray-500">Mobile 1:1</p>
                            <img
                              src={getImgSrc(image.mobileImageUrl)}
                              alt={`${image.title} mobile`}
                              className="h-24 w-24 object-cover rounded"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext x="50" y="50" text-anchor="middle" dy=".3em" fill="%23999" font-size="12"%3EInvalid URL%3C/text%3E%3C/svg%3E';
                              }}
                            />
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="w-full h-32 bg-red-100 border-2 border-red-300 rounded flex items-center justify-center text-xs text-red-600 text-center p-2">
                        ⚠️ URL không hợp lệ: <br />
                        <code className="text-xs">{image.imageUrl}</code>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="md:col-span-2">
                    <h3 className="font-semibold text-lg">{image.title}</h3>
                    {image.titleColor?.trim() ? (
                      <p className="text-xs text-gray-500 mt-1">
                        Màu tiêu đề: <code>{image.titleColor}</code>
                      </p>
                    ) : null}
                    {image.descriptionColor?.trim() ? (
                      <p className="text-xs text-gray-500 mt-1">
                        Màu nội dung: <code>{image.descriptionColor}</code>
                      </p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <i
                          className="h-3 w-3 rounded-full border border-gray-300"
                          style={{ backgroundColor: image.backgroundColor || '#fbfaf3' }}
                        />
                        Nền: <code>{image.backgroundColor || 'mặc định'}</code>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <i
                          className="h-3 w-3 rounded-full border border-gray-300"
                          style={{ backgroundColor: image.accentColor || '#7d7d23' }}
                        />
                        Điểm nhấn: <code>{image.accentColor || 'mặc định'}</code>
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{image.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Mobile: {image.mobileImageUrl ? 'có ảnh riêng 1:1' : 'đang dùng lại ảnh desktop'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      ID: {heroId?.slice(0, 8) || 'N/A'}...
                    </p>
                    {image.isActive && (
                      <span className="inline-block mt-2 px-2 py-1 bg-green-500 text-white text-xs rounded">
                        ✅ Đang Hiển Thị
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="md:col-span-1 flex flex-col gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(image);
                      }}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      ✏️ Sửa
                    </button>
                    {!image.isActive && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (heroId) handleSetActive(heroId);
                        }}
                        className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                      >
                        ✅ Kích Hoạt
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (heroId) handleDelete(heroId);
                      }}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </div>
              </div>
                );
              })()
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
