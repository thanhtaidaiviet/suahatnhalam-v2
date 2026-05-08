'use client';

/**
 * Admin Panel - Category Manager
 *
 * Quáº£n lÃ½ danh má»¥c sáº£n pháº©m: thÃªm/sá»­a/xÃ³a
 */

import React, { useEffect, useState } from 'react';
import { getAdminToken } from '@/lib/auth';
import { useToast } from '@/lib/hooks/useToast';

interface Category {
  _id?: string;
  id?: string;
  name: string;
  slug?: string;
  description?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

function getCategoryId(c: Category): string {
  return (c.id ?? c._id ?? '').toString();
}

function authHeaders() {
  const token = getAdminToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export default function CategoryManager() {
  const { success, error } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/categories`);
      const data = await res.json();
      const list: Category[] = Array.isArray(data) ? data : data?.data || [];
      setCategories(list);
    } catch (err) {
      console.error('Failed to load categories:', err);
      error('KhÃ´ng thá»ƒ táº£i danh má»¥c.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleReset = () => {
    setEditingId(null);
    setFormData({ name: '', description: '' });
  };

  const handleEdit = (c: Category) => {
    setEditingId(getCategoryId(c) || null);
    setFormData({
      name: c.name || '',
      description: c.description || '',
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Báº¡n cháº¯c cháº¯n muá»‘n xÃ³a danh má»¥c nÃ y?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      success('XÃ³a danh má»¥c thÃ nh cÃ´ng!');
      await loadCategories();
    } catch (err) {
      console.error('Delete category error:', err);
      error('XÃ³a danh má»¥c tháº¥t báº¡i.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      error('Vui lÃ²ng nháº­p tÃªn danh má»¥c.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
      };

      if (editingId) {
        const res = await fetch(`${API_BASE_URL}/categories/${editingId}`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update failed');
        success('Cáº­p nháº­t danh má»¥c thÃ nh cÃ´ng!');
      } else {
        const res = await fetch(`${API_BASE_URL}/categories`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create failed');
        success('ThÃªm danh má»¥c thÃ nh cÃ´ng!');
      }

      handleReset();
      await loadCategories();
    } catch (err) {
      console.error('Save category error:', err);
      error(err instanceof Error ? err.message : 'CÃ³ lá»—i xáº£y ra, vui lÃ²ng thá»­ láº¡i.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">
          {editingId ? 'âœï¸ Chá»‰nh Sá»­a Danh Má»¥c' : 'âž• ThÃªm Danh Má»¥c'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">TÃªn danh má»¥c *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                placeholder="VD: Sá»¯a háº¡t / Sá»¯a chua"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">MÃ´ táº£</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                placeholder="MÃ´ táº£ ngáº¯n..."
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'â³ Äang lÆ°u...' : editingId ? 'ðŸ’¾ Cáº­p nháº­t' : 'âž• ThÃªm má»›i'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                âœ• Há»§y
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">ðŸ“‹ Danh sÃ¡ch danh má»¥c</h3>

        {loading ? (
          <p className="text-center text-gray-500">â³ Äang táº£i...</p>
        ) : categories.length === 0 ? (
          <p className="text-center text-gray-500">ChÆ°a cÃ³ danh má»¥c nÃ o</p>
        ) : (
          <div className="space-y-3">
            {categories.map((c) => {
              const id = getCategoryId(c);
              return (
                <div
                  key={id || c.name}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-900 truncate">{c.name}</div>
                    {c.description ? (
                      <div className="text-sm text-gray-600 line-clamp-2">{c.description}</div>
                    ) : (
                      <div className="text-sm text-gray-400">(ChÆ°a cÃ³ mÃ´ táº£)</div>
                    )}
                    {c.slug ? (
                      <div className="text-xs text-gray-400 mt-1">Slug: {c.slug}</div>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => handleEdit(c)}
                      className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      âœï¸ Sá»­a
                    </button>
                    <button
                      onClick={() => id && handleDelete(id)}
                      disabled={!id}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 disabled:opacity-50"
                    >
                      ðŸ—‘ï¸ XÃ³a
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

