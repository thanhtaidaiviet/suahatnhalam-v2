'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { orderApi } from '@/lib/api/order-api';
import { formatVnd } from '@/lib/utils/format-vnd';
import { Order } from '@/types';

function CheckBadgeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8.5 12.3l2.2 2.2 4.8-5.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      setError('Không tìm thấy mã đơn hàng để hiển thị.');
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const { data } = await orderApi.getPublicById(orderId);
        setOrder(data);
      } catch (err) {
        console.error(err);
        setError('Không tải được thông tin đơn hàng. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen px-4 py-16 bg-[radial-gradient(1000px_520px_at_15%_0%,color-mix(in_srgb,var(--primary-soft)_70%,white)_0%,transparent_60%),radial-gradient(900px_500px_at_90%_12%,color-mix(in_srgb,var(--accent-sage)_20%,white)_0%,transparent_56%)]">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/50 bg-white/80 p-8 text-center shadow-[0_24px_70px_-38px_rgba(31,31,22,0.35)] backdrop-blur-md sm:p-10">
          <p className="text-[color:var(--text-muted)]">Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen px-4 py-16 bg-[radial-gradient(1000px_520px_at_15%_0%,color-mix(in_srgb,var(--primary-soft)_70%,white)_0%,transparent_60%),radial-gradient(900px_500px_at_90%_12%,color-mix(in_srgb,var(--accent-sage)_20%,white)_0%,transparent_56%)]">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-red-100 bg-white/85 p-8 shadow-[0_24px_70px_-38px_rgba(31,31,22,0.35)] backdrop-blur-md sm:p-10">
          <div className="rounded-3xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
            {error || 'Không tìm thấy đơn hàng.'}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/cart"
              className="inline-flex items-center justify-center rounded-full bg-[color:var(--primary)] px-6 py-3 font-semibold text-[color:var(--bg)] transition-colors hover:bg-[color:var(--primary-hover)]"
            >
              Quay lại giỏ hàng
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-full border border-[color:var(--border)] bg-white/70 px-6 py-3 font-semibold text-[color:var(--text)] transition-colors hover:bg-white"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const paymentMethodLabel =
    order.paymentMethod === 'bank_transfer'
      ? 'Chuyển khoản ngân hàng'
      : order.paymentMethod === 'cod'
        ? 'Thanh toán khi nhận hàng'
        : order.paymentMethod || 'Thanh toán khi nhận hàng';

  const recipientName = order.shippingAddress?.fullName || 'Khách hàng';
  const addressParts = [
    order.shippingAddress?.street,
    order.shippingAddress?.city,
    order.shippingAddress?.state,
    order.shippingAddress?.zipCode,
    order.shippingAddress?.country,
  ].filter(Boolean);

  return (
    <div className="min-h-screen px-4 py-10 sm:py-16 bg-[radial-gradient(1000px_520px_at_15%_0%,color-mix(in_srgb,var(--primary-soft)_70%,white)_0%,transparent_60%),radial-gradient(900px_500px_at_90%_12%,color-mix(in_srgb,var(--accent-sage)_20%,white)_0%,transparent_56%)]">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-[36px] border border-white/50 bg-white/80 p-6 shadow-[0_24px_70px_-38px_rgba(31,31,22,0.35)] backdrop-blur-md sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-start">
            <div>
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-[22px] bg-[color:var(--primary-soft)] text-[color:var(--primary)] shadow-[0_18px_45px_-30px_rgba(125,125,35,0.6)]">
                <CheckBadgeIcon className="h-8 w-8" />
              </div>

              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--primary-hover)]">
                Đặt hàng thành công
              </p>
              <h1 className="mt-3 font-serif text-3xl tracking-tight text-[color:var(--text)] sm:text-4xl">
                Cảm ơn {recipientName}, đơn hàng của bạn đã được ghi nhận.
              </h1>
              <p className="mt-4 max-w-2xl text-[color:var(--text-muted)]">
                Shop sẽ liên hệ xác nhận trong thời gian sớm nhất. Bạn có thể lưu lại mã đơn bên dưới để theo dõi tiến trình xử lý.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[24px] border border-[color:var(--border)] bg-white/70 p-4">
                  <p className="text-sm text-[color:var(--text-muted)]">Mã đơn hàng</p>
                  <p className="mt-2 text-xl font-bold text-[color:var(--text)]">{order.orderNumber}</p>
                </div>
                <div className="rounded-[24px] border border-[color:var(--border)] bg-white/70 p-4">
                  <p className="text-sm text-[color:var(--text-muted)]">Tổng thanh toán</p>
                  <p className="mt-2 text-xl font-bold text-[color:var(--primary-hover)]">{formatVnd(order.total)}</p>
                </div>
                <div className="rounded-[24px] border border-[color:var(--border)] bg-white/70 p-4">
                  <p className="text-sm text-[color:var(--text-muted)]">Thanh toán</p>
                  <p className="mt-2 text-base font-semibold text-[color:var(--text)]">{paymentMethodLabel}</p>
                </div>
              </div>

              {order.paymentMethod === 'bank_transfer' && order.paymentStatus === 'pending' && (
                <div className="mt-6 rounded-[28px] border border-blue-200 bg-blue-50/90 p-5 text-blue-900">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em]">Thông tin chuyển khoản</p>
                  <p className="mt-3">
                    Vui lòng chuyển <strong>{formatVnd(order.total)}</strong> với nội dung <strong>{order.orderNumber}</strong>.
                  </p>
                  <p className="mt-2 text-sm text-blue-800">
                    Sau khi nhận được thanh toán, shop sẽ xử lý đơn hàng của bạn ngay.
                  </p>
                </div>
              )}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/orders/${order.id || order._id}`}
                  className="inline-flex items-center justify-center rounded-full bg-[color:var(--primary)] px-6 py-3 font-semibold text-[color:var(--bg)] transition-colors hover:bg-[color:var(--primary-hover)]"
                >
                  Xem chi tiết đơn
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-full border border-[color:var(--border)] bg-white/70 px-6 py-3 font-semibold text-[color:var(--text)] transition-colors hover:bg-white"
                >
                  Tiếp tục mua sắm
                </Link>
              </div>
            </div>

            <aside className="rounded-[30px] border border-[color:var(--border)]/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,255,255,0.82))] p-6 shadow-[0_20px_50px_-35px_rgba(31,31,22,0.35)]">
              <h2 className="text-xl font-semibold text-[color:var(--text)]">Thông tin giao nhận</h2>

              <div className="mt-5 space-y-5">
                <div>
                  <p className="text-sm text-[color:var(--text-muted)]">Người nhận</p>
                  <p className="mt-1 font-semibold text-[color:var(--text)]">{recipientName}</p>
                  {order.shippingAddress?.phone && (
                    <p className="mt-1 text-sm text-[color:var(--text-muted)]">{order.shippingAddress.phone}</p>
                  )}
                </div>

                <div>
                  <p className="text-sm text-[color:var(--text-muted)]">Địa chỉ</p>
                  <p className="mt-1 leading-7 text-[color:var(--text)]">
                    {addressParts.join(', ') || 'Sẽ được xác nhận khi giao hàng'}
                  </p>
                </div>

                <div className="border-t border-[color:var(--border)] pt-5">
                  <p className="text-sm text-[color:var(--text-muted)]">Trạng thái hiện tại</p>
                  <div className="mt-3 inline-flex rounded-full bg-[color:var(--primary-soft)] px-4 py-2 text-sm font-semibold text-[color:var(--primary-hover)]">
                    {order.status === 'pending' ? 'Đang chờ xác nhận' : order.status}
                  </div>
                </div>

                <div className="border-t border-[color:var(--border)] pt-5">
                  <p className="text-sm text-[color:var(--text-muted)]">Sản phẩm</p>
                  <div className="mt-3 space-y-3">
                    {order.items.map((item, index) => (
                      <div key={`${item.productId}-${index}`} className="flex items-start justify-between gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-[color:var(--text)]">{item.productName}</p>
                          <p className="text-[color:var(--text-muted)]">SL: {item.quantity}</p>
                        </div>
                        <p className="font-semibold text-[color:var(--text)]">{formatVnd(item.subtotal)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen px-4 py-16 bg-[radial-gradient(1000px_520px_at_15%_0%,color-mix(in_srgb,var(--primary-soft)_70%,white)_0%,transparent_60%),radial-gradient(900px_500px_at_90%_12%,color-mix(in_srgb,var(--accent-sage)_20%,white)_0%,transparent_56%)]">
      <div className="mx-auto max-w-3xl rounded-[32px] border border-white/50 bg-white/80 p-8 text-center shadow-[0_24px_70px_-38px_rgba(31,31,22,0.35)] backdrop-blur-md sm:p-10">
        <p className="text-[color:var(--text-muted)]">Đang tải thông tin đơn hàng...</p>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
