'use client';

import React from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import ProductManager from '@/components/admin/ProductManager';
import { ToastContainer } from '@/components/admin/Toast';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { useToast } from '@/lib/hooks/useToast';
import { useConfirm } from '@/lib/hooks/useConfirm';

export default function AdminProductsPage() {
  const { toasts, removeToast } = useToast();
  const { isOpen, title, message, handleConfirm, handleCancel } = useConfirm();

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <AdminHeader
            title="Quản lý Sản phẩm"
            description="Thêm, sửa, xóa và cập nhật sản phẩm"
          />

          <div className="flex flex-col gap-8 mt-6">
            <ProductManager />
          </div>
        </div>
      </main>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <ConfirmDialog
        isOpen={isOpen}
        title={title}
        message={message}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </div>
  );
}
