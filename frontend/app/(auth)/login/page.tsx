'use client';

import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';

export default function LoginPage() {
  return (
    <AuthShell
      title="Tính năng đăng nhập đang tạm ẩn"
      subtitle="Bạn có thể mua hàng như khách và điền thông tin nhận hàng ở bước thanh toán."
      footer={
        <Link href="/products" className="text-sm font-medium text-emerald-700 hover:text-emerald-600 transition-colors">
          Tiếp tục mua sắm
        </Link>
      }
    >
      <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200">
        <p className="text-sm text-stone-700 text-center">
          Nếu bạn cần quản lý đơn hàng theo tài khoản, mình có thể bật lại sau.
        </p>
      </div>
    </AuthShell>
  );
}
