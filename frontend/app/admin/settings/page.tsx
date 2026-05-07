'use client';

import React from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useToast } from '@/lib/hooks/useToast';
import { ToastContainer } from '@/components/admin/Toast';
import { AdminSettings } from '@/components/admin/AdminSettings';

export default function SettingsDashboard() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <AdminHeader
            title="Quản lý tài khoản"
            description="Thay đổi mật khẩu và tạo tài khoản Admin mới"
          />

          <div className="mt-6">
            <AdminSettings />
          </div>
        </div>
      </main>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
