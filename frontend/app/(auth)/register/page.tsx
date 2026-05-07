'use client';

import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';

export default function RegisterPage() {
  return (
    <AuthShell
      title="Tính năng đăng ký đang tạm ẩn"
      subtitle="Hiện tại shop cho phép mua hàng không cần tài khoản."
      footer={
        <>
          <Link href="/products" className="text-sm font-medium text-emerald-700 hover:text-emerald-600 transition-colors">
            Tiếp tục mua sắm
          </Link>
        </>
      }
    >
      <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200">
        <p className="text-sm text-stone-700 text-center">
          Bạn vẫn có thể đặt hàng bình thường và điền thông tin nhận hàng khi thanh toán.
        </p>
        <p className="mt-2 text-xs text-stone-500 text-center">
          Nếu sau này cần tích điểm/ưu đãi theo tài khoản, mình bật lại tính năng đăng ký.
        </p>
      </div>
    </AuthShell>
  );
}
