'use client';

import React from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import CategoryManager from '@/components/admin/CategoryManager';
import { ToastContainer } from '@/components/admin/Toast';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { useToast } from '@/lib/hooks/useToast';
import { useConfirm } from '@/lib/hooks/useConfirm';

export default function AdminCategoriesPage() {
  const { toasts, removeToast } = useToast();
  const { isOpen, title, message, handleConfirm, handleCancel } = useConfirm();

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <AdminHeader title="Quản lý Danh mục" description="Thêm, sửa, xóa danh mục sản phẩm" />

          <div className="flex flex-col gap-8 mt-6">
            <CategoryManager />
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

