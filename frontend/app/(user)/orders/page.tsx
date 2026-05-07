'use client';

import Link from 'next/link';

export default function OrdersPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-3">Đơn hàng</h1>
      <p className="text-gray-600 mb-6">
        Shop đang tạm ẩn tính năng tài khoản, nên danh sách đơn theo tài khoản chưa dùng.
        Sau khi đặt hàng, bạn vẫn xem được chi tiết đơn ngay trên trang xác nhận.
      </p>
      <Link href="/products" className="inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}
