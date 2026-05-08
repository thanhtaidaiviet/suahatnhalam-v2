'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { orderApi } from '@/lib/api/order-api';
import { Order } from '@/types';

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const { data } = await orderApi.getPublicById(orderId);
      setOrder(data);
    } catch (err) {
      setError('Failed to load order');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className="text-center text-gray-500">Loading order...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error || 'Order not found'}
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Order Details</h1>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          ← Quay lại
        </button>
      </div>

      {order.status === 'pending' && order.paymentStatus === 'pending' && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
          ✓ Đặt hàng thành công! {order.paymentMethod === 'bank_transfer' ? 'Vui lòng xem thông tin chuyển khoản bên dưới.' : 'Đơn hàng sẽ sớm được xử lý.'}
        </div>
      )}

      {order.paymentMethod === 'bank_transfer' && order.paymentStatus === 'pending' && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-6 py-5 rounded-lg mb-6">
          <h3 className="font-bold text-lg mb-2">Thông tin chuyển khoản</h3>
          <p className="mb-2">Vui lòng chuyển khoản số tiền <strong>{order.total.toLocaleString()}đ</strong> với nội dung:</p>
          <div className="bg-white p-4 rounded border border-blue-100 font-mono text-center text-lg mb-2 shadow-sm font-bold tracking-wider">
            {order.orderNumber}
          </div>
          <p className="text-sm mt-3">Chúng tôi sẽ xử lý đơn hàng ngay khi nhận được thanh toán.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status */}
          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Order Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Order #:</span>
                <span className="font-semibold">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Payment Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.paymentStatus)}`}>
                  {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Payment Method:</span>
                <span className="font-semibold">
                  {order.paymentMethod === 'bank_transfer' ? 'Chuyển khoản (Bank Transfer)' : (order.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : (order.paymentMethod || 'COD'))}
                </span>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tracking #:</span>
                  <span className="font-semibold">{order.trackingNumber}</span>
                </div>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between border-b pb-4 last:border-b-0">
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-gray-600 text-sm">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${item.subtotal.toFixed(2)}</p>
                    <p className="text-gray-600 text-sm">${item.pricePerUnit.toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
            <p className="text-gray-600">
              {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-6 h-fit">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>${order.shipping.toFixed(2)}</span>
            </div>
            <div className="border-t pt-4 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Dates */}
          <div className="text-sm text-gray-600 space-y-2 border-t pt-4">
            <p>
              <span className="font-semibold">Ordered:</span> {new Date(order.createdAt).toLocaleDateString()}
            </p>
            <p>
              <span className="font-semibold">Last Updated:</span> {new Date(order.updatedAt).toLocaleDateString()}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 space-y-2">
            <Link
              href="/products"
              className="block text-center px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
