'use client';

import { useCartStore } from '@/store/cart';
import { formatVnd } from '@/lib/utils/format-vnd';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { cartApi } from '@/lib/api/cart-api';
import { orderApi } from '@/lib/api/order-api';
import { getGuestUserId } from '@/lib/utils/guest-user';
import { buildGuestOrderItems } from '@/lib/utils/order-payload';

function LeafIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M20 4c-7.2.2-12.4 3-15.2 7.2C2.7 14.8 3.4 19 3.4 19s4.2.7 7.8-1.4C15.3 14.8 18 9.6 20 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8 16c1.5-2.6 4.3-5.2 8.6-7.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCartStore();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    note: '',
    paymentMethod: 'cod',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const total = getTotal();

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setError('Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ giao hàng.');
      toast.error('Vui lòng nhập đầy đủ thông tin giao hàng.');
      return;
    }

    setIsLoading(true);
    try {
      const userId = getGuestUserId();
      const cartItems = buildGuestOrderItems(items);
      const { data: guestCart } = await cartApi.build({ userId, items: cartItems });

      const orderData = {
        userId,
        items: guestCart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: item.priceAtTime,
        })),
        shippingAddress: {
          fullName: formData.name,
          phone: formData.phone,
          street: formData.address,
        },
        notes: formData.note,
        paymentMethod: formData.paymentMethod,
      };

      const { data: order } = await orderApi.create(orderData);
      const orderId = (order as any).id || (order as any)._id;

      toast.success('Đặt hàng thành công! Đơn hàng của bạn sẽ sớm được xử lý.');
      clearCart();
      router.push(`/checkout/success?orderId=${orderId}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || err?.message || 'Tạo đơn hàng thất bại. Vui lòng thử lại.');
      toast.error('Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-10 bg-[radial-gradient(1200px_600px_at_10%_0%,color-mix(in_srgb,var(--primary-soft)_60%,white)_0%,transparent_60%),radial-gradient(900px_500px_at_95%_10%,color-mix(in_srgb,var(--accent-sage)_18%,white)_0%,transparent_55%)]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <nav className="text-sm text-[color:var(--text-muted)] flex items-center gap-2">
            <Link href="/" className="hover:text-[color:var(--text)] transition-colors">
              Trang chủ
            </Link>
            <span className="opacity-60">/</span>
            <span className="text-[color:var(--text)]">Giỏ hàng</span>
          </nav>

          <div className="mt-3 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[color:var(--text)]">
                Giỏ hàng
              </h1>
              <p className="mt-2 text-[color:var(--text-muted)]">
                {items.length === 0 ? 'Chọn thêm hạt ngon cho hôm nay.' : `Bạn có ${items.length} sản phẩm trong giỏ.`}
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cột trái: Danh sách sản phẩm */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white/80 backdrop-blur-md p-5 sm:p-6 rounded-[28px] shadow-[0_18px_45px_-25px_rgba(31,31,22,0.25)] border border-white/40">
              {items.length === 0 ? (
                <div className="text-center py-10">
                  <div className="mx-auto h-14 w-14 rounded-2xl bg-[color:var(--primary-soft)] text-[color:var(--primary)] flex items-center justify-center">
                    <LeafIcon className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-[color:var(--text-muted)]">Giỏ hàng của bạn đang trống.</p>
                  <div className="mt-6 flex items-center justify-center gap-3">
                    <Link
                      href="/products"
                      className="inline-flex items-center justify-center rounded-full bg-[color:var(--primary)] text-[color:var(--bg)] px-6 py-3 font-semibold hover:bg-[color:var(--primary-hover)] transition-colors"
                    >
                      Tiếp tục mua sắm
                    </Link>
                    <Link
                      href="/"
                      className="inline-flex items-center justify-center rounded-full border border-[color:var(--border)] bg-white/70 px-6 py-3 font-semibold text-[color:var(--text)] hover:bg-white transition-colors"
                    >
                      Về trang chủ
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => {
                    const lineTotal = item.product.price * item.quantity;
                    const productHref = `/products/${item.product.slug || item.product.id || item.product._id}`;
                    const imageSrc =
                      item.product.images?.[0]?.url || item.product.image || '/placeholder-product.png';

                    return (
                      <div
                        key={item.product.id || item.product._id}
                        className="group rounded-3xl border border-[color:var(--border)]/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(255,255,255,0.78))] p-4 sm:p-5 transition-shadow hover:shadow-[0_20px_50px_-35px_rgba(31,31,22,0.35)]"
                      >
                        <div className="flex items-start gap-4">
                          <Link
                            href={productHref}
                            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0 bg-[color:var(--surface)] border border-white/50"
                            aria-label={`Xem sản phẩm ${item.product.name}`}
                          >
                            <Image src={imageSrc} alt={item.product.name} fill className="object-cover" />
                          </Link>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <Link href={productHref} className="block">
                                  <h3 className="text-lg sm:text-xl font-semibold text-[color:var(--text)] truncate group-hover:text-[color:var(--primary-hover)] transition-colors">
                                    {item.product.name}
                                  </h3>
                                </Link>
                                <p className="mt-1 text-sm text-[color:var(--text-muted)]">
                                  Đơn giá: <span className="font-semibold text-[color:var(--text)]">{formatVnd(item.product.price)}</span>
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.product.id || item.product._id)}
                                className="inline-flex items-center rounded-full border border-[color:var(--border)] bg-white/70 px-3 py-1.5 text-sm font-semibold text-[color:var(--text-muted)] hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors"
                                aria-label={`Xóa ${item.product.name} khỏi giỏ`}
                              >
                                Xóa
                              </button>
                            </div>

                            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <div className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-white/70 p-1">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.product.id || item.product._id, Math.max(1, item.quantity - 1))}
                                    className="h-9 w-9 rounded-full grid place-items-center text-[color:var(--text)] hover:bg-[color:var(--surface)] transition-colors"
                                    aria-label="Giảm số lượng"
                                  >
                                    <span className="text-lg leading-none">−</span>
                                  </button>
                                  <span className="w-10 text-center font-semibold text-[color:var(--text)] tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.product.id || item.product._id, item.quantity + 1)}
                                    className="h-9 w-9 rounded-full grid place-items-center text-[color:var(--text)] hover:bg-[color:var(--surface)] transition-colors"
                                    aria-label="Tăng số lượng"
                                  >
                                    <span className="text-lg leading-none">+</span>
                                  </button>
                                </div>
                                <span className="text-sm text-[color:var(--text-muted)]">
                                  Tạm tính:{' '}
                                  <span className="font-semibold text-[color:var(--text)]">{formatVnd(lineTotal)}</span>
                                </span>
                              </div>

                              <div className="text-right">
                                <p className="text-sm text-[color:var(--text-muted)]">Thành tiền</p>
                                <p className="text-lg sm:text-xl font-bold text-[color:var(--primary-hover)]">
                                  {formatVnd(lineTotal)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="flex items-center justify-between gap-3 px-1">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-full border border-[color:var(--border)] bg-white/70 px-5 py-2.5 font-semibold text-[color:var(--text)] hover:bg-white transition-colors"
                >
                  + Mua thêm
                </Link>
                <div className="text-sm text-[color:var(--text-muted)]">
                  Tổng tạm tính: <span className="font-bold text-[color:var(--text)]">{formatVnd(total)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Cột phải: Thông tin giao hàng & Tạm tính */}
          <div className="lg:col-span-5 relative">
            <div className="bg-white/85 backdrop-blur-md p-5 sm:p-6 rounded-[28px] shadow-[0_18px_45px_-25px_rgba(31,31,22,0.25)] border border-white/40 sticky top-24">
              <div className="flex items-center justify-between gap-3 mb-6">
                <h2 className="text-xl font-semibold text-[color:var(--text)]">Thông tin giao hàng</h2>
              </div>
              
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-sm text-[color:var(--text-muted)] mb-1">Họ và tên *</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-[color:var(--border)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[color:var(--primary)]" 
                    placeholder="Nhập tên người nhận" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-[color:var(--text-muted)] mb-1">Số điện thoại *</label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-[color:var(--border)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[color:var(--primary)]" 
                    placeholder="Ví dụ: 0912 345 678" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-[color:var(--text-muted)] mb-1">Địa chỉ giao hàng chi tiết *</label>
                  <textarea 
                    rows={3} 
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-[color:var(--border)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[color:var(--primary)]" 
                    placeholder="Số nhà, đường, phường/xã, quận/huyện..."
                  ></textarea>
                </div>
                <div>
                  <label className="block text-sm text-[color:var(--text-muted)] mb-1">Ghi chú (Tùy chọn)</label>
                  <textarea 
                    rows={2} 
                    value={formData.note}
                    onChange={(e) => setFormData({...formData, note: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-[color:var(--border)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[color:var(--primary)]" 
                    placeholder="Giao giờ hành chính, gọi trước khi giao..."
                  ></textarea>
                </div>

                <div className="mt-4">
                  <label className="block text-sm text-[color:var(--text-muted)] mb-2 font-semibold">Phương thức thanh toán *</label>
                  <div className="space-y-3">
                    <label className={`block rounded-2xl border ${formData.paymentMethod === 'cod' ? 'border-[color:var(--primary)] bg-[color:var(--primary)]/5' : 'border-[color:var(--border)] bg-white/60'} p-4 cursor-pointer transition-colors`}>
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="paymentMethod" 
                          value="cod"
                          checked={formData.paymentMethod === 'cod'}
                          onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                          className="w-5 h-5 text-[color:var(--primary)] focus:ring-[color:var(--primary)]"
                        />
                        <div>
                          <span className="block text-[color:var(--text)] font-semibold">Thanh toán khi nhận hàng (COD)</span>
                          <span className="block text-sm text-[color:var(--text-muted)] mt-1">Giao hàng và thu tiền tận nơi.</span>
                        </div>
                      </div>
                    </label>

                    <label className={`block rounded-2xl border ${formData.paymentMethod === 'bank_transfer' ? 'border-[color:var(--primary)] bg-[color:var(--primary)]/5' : 'border-[color:var(--border)] bg-white/60'} p-4 cursor-pointer transition-colors`}>
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="paymentMethod" 
                          value="bank_transfer"
                          checked={formData.paymentMethod === 'bank_transfer'}
                          onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                          className="w-5 h-5 text-[color:var(--primary)] focus:ring-[color:var(--primary)]"
                        />
                        <div>
                          <span className="block text-[color:var(--text)] font-semibold">Chuyển khoản (Bank Transfer)</span>
                          <span className="block text-sm text-[color:var(--text-muted)] mt-1">Tài khoản ngân hàng sẽ được hiển thị sau khi đặt.</span>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-100">
                    {error}
                  </div>
                )}
                
                <div className="border-t border-[color:var(--border)]/70 pt-5 mt-6">
                  <div className="flex justify-between text-[color:var(--text-muted)] mb-2">
                    <span>Tạm tính</span>
                    <span className="font-semibold text-[color:var(--text)]">{formatVnd(total)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-extrabold text-[color:var(--primary-hover)] mb-5">
                    <span>Tổng cộng</span>
                    <span>{formatVnd(total)}</span>
                  </div>
                  <button 
                    type="submit" 
                    disabled={items.length === 0 || isLoading}
                    className="w-full rounded-full bg-[color:var(--primary)] hover:bg-[color:var(--primary-hover)] disabled:bg-[color:var(--border)] disabled:cursor-not-allowed text-[color:var(--bg)] font-semibold py-4 transition-colors shadow-[0_18px_45px_-28px_rgba(125,125,35,0.55)] flex justify-center items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Đang xử lý...
                      </>
                    ) : (
                      'Đặt Hàng Ngay'
                    )}
                  </button>
                  <p className="mt-3 text-xs text-[color:var(--text-muted)]">
                    Bằng việc đặt hàng, bạn đồng ý để shop liên hệ xác nhận qua số điện thoại đã cung cấp.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
