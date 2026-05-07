'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/molecules/ProductCard';
import { productApi } from '@/lib/api/product-api';
import { Product, Category } from '@/types';

type CategoriesResponse = Category[] | { data?: Category[] };

function getCategoryId(c: Category): string {
  return (c.id ?? c._id ?? '').toString();
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('');
  const [categoryQuery, setCategoryQuery] = useState('');
  const limit = 12;

  useEffect(() => {
    void fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, appliedSearch, activeCategoryId]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${base}/categories`);
        if (!res.ok) throw new Error('Failed to load categories');
        const data: CategoriesResponse = await res.json();
        const list = Array.isArray(data) ? data : data?.data || [];
        setCategories(list);
      } catch (err) {
        // Category sidebar should not block products rendering
        console.error(err);
      }
    };

    void fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = activeCategoryId
        ? await productApi.getByCategory(activeCategoryId, skip, limit)
        : appliedSearch
          ? await productApi.search(appliedSearch, skip, limit)
          : await productApi.getAll({ skip, limit });
      setProducts(data.data);
      setTotal(data.total);
    } catch (err) {
      setError('Lỗi khi tải dữ liệu sản phẩm');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    const q = searchQuery.trim();
    setActiveCategoryId('');
    setCategoryQuery('');
    setSkip(0);
    setAppliedSearch(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(skip / limit) + 1;

  const filteredCategories = categories.filter((c) => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return true;
    return (c.name || '').toLowerCase().includes(q) || (c.slug || '').toLowerCase().includes(q);
  });

  return (
    <div className="bg-bg min-h-screen py-10 px-4 text-text">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-light text-text mb-4">Tinh Tuý Từ Thiên Nhiên</h1>
        <p className="text-text-muted max-w-2xl mx-auto">Vị ngọt tự nhiên - Tươi mới mỗi ngày - Không chất bảo quản</p>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        {/* Sidebar / Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div className="bg-bg p-6 rounded-3xl shadow-sm border border-border">
            <h3 className="font-semibold text-text mb-4">Tìm kiếm</h3>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Nhập tên sản phẩm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full px-4 py-2 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary bg-surface text-sm"
              />
            </div>
            <button
              onClick={handleSearch}
              className="w-full py-2 bg-primary text-[color:var(--bg)] rounded-xl hover:bg-primary-hover transition font-semibold"
            >
              Tìm kiếm
            </button>
          </div>

          <div className="bg-bg p-6 rounded-3xl shadow-sm border border-border">
            <h3 className="font-semibold text-text mb-4">Danh Mục</h3>
            <input
              type="text"
              placeholder="Gõ để gợi ý danh mục..."
              value={categoryQuery}
              onChange={(e) => setCategoryQuery(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary bg-surface text-sm mb-4"
            />

            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategoryId('');
                    setAppliedSearch('');
                    setSkip(0);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition ${
                    !activeCategoryId
                      ? 'border-primary bg-primary/10 text-primary font-semibold'
                      : 'border-transparent text-text-muted hover:text-primary hover:bg-surface'
                  }`}
                >
                  Tất cả
                </button>
              </li>

              {filteredCategories.length === 0 ? (
                <li className="text-text-muted px-3 py-2">Không có danh mục phù hợp.</li>
              ) : (
                filteredCategories.map((c) => {
                  const id = getCategoryId(c);
                  const active = Boolean(id) && id === activeCategoryId;
                  return (
                    <li key={id || c.slug || c.name}>
                      <button
                        type="button"
                        onClick={() => {
                          if (!id) return;
                          setActiveCategoryId(id);
                          setAppliedSearch('');
                          setSkip(0);
                        }}
                        disabled={!id}
                        className={`w-full text-left px-3 py-2 rounded-xl border transition ${
                          active
                            ? 'border-primary bg-primary/10 text-primary font-semibold'
                            : 'border-transparent text-text-muted hover:text-primary hover:bg-surface'
                        } ${!id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={c.slug ? `/${c.slug}` : undefined}
                      >
                        {c.name}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center flex-col items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
              <p className="text-text-muted">Đang tải sản phẩm...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-bg rounded-3xl border border-border shadow-sm">
              <p className="text-text-muted mb-4 text-lg">Không tìm thấy sản phẩm nào phù hợp.</p>
              {(appliedSearch || activeCategoryId) && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setAppliedSearch('');
                    setActiveCategoryId('');
                    setSkip(0);
                    fetchProducts();
                  }}
                  className="text-primary font-semibold hover:text-primary-hover underline"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-12 bg-bg px-6 py-4 rounded-full border border-border shadow-sm mx-auto w-max">
                  <button
                    onClick={() => setSkip(Math.max(0, skip - limit))}
                    disabled={skip === 0}
                    className="px-4 py-2 text-text-muted hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Trước
                  </button>

                  <div className="flex gap-1 items-center">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setSkip((page - 1) * limit)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          currentPage === page
                            ? 'bg-primary text-[color:var(--bg)] font-semibold shadow-md'
                            : 'text-text-muted hover:bg-surface'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setSkip(skip + limit)}
                    disabled={skip + limit >= total}
                    className="px-4 py-2 text-text-muted hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
