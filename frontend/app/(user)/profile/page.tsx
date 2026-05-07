'use client';

import { useAuthStore } from '@/store/auth';
import Link from 'next/link';

export default function ProfilePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-3">Tài khoản</h1>
      <p className="text-gray-600 mb-6">
        Shop đang tạm ẩn tính năng tài khoản/đăng nhập để mua hàng nhanh hơn.
      </p>
      <Link href="/products" className="inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}
