'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LogOut, Package, Image, UserCog, Tags } from 'lucide-react';
import { clearAdminToken } from '@/lib/auth';

export function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    clearAdminToken();
    router.push('/');
  };

  const isActive = (href: string) => {
    return pathname === href
      ? 'bg-primary-soft text-primary border-l-4 border-primary'
      : 'text-gray-700 hover:bg-gray-50';
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-xs text-gray-500 mt-1">Dashboard</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-4 space-y-2">
        <Link
          href="/admin"
          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive(
            '/admin'
          )}`}
        >
          <Image className="w-5 h-5" />
          <span className="font-medium">Hero Section</span>
        </Link>

        <Link
          href="/admin/products"
          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive(
            '/admin/products'
          )}`}
        >
          <Package className="w-5 h-5" />
          <span className="font-medium">Products</span>
        </Link>

        <Link
          href="/admin/categories"
          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive(
            '/admin/categories'
          )}`}
        >
          <Tags className="w-5 h-5" />
          <span className="font-medium">Danh mục</span>
        </Link>
        <Link
          href="/admin/settings"
          className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
            pathname === '/admin/settings' ? 'bg-primary-soft text-primary border-l-4 border-primary' : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <UserCog className="w-5 h-5" />
          <span className="font-medium">Tài khoản</span>
        </Link>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
