'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAdminToken } from '@/lib/auth';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!getAdminToken()) {
      router.push('/admin/login');
    }
  }, [router]);

  return <>{children}</>;
}
