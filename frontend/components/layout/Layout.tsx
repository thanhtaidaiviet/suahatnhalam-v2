'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/layout/Header';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text">
      {!isAdmin && <Header />}
      <main className={`flex-1 w-full relative ${!isAdmin && pathname !== '/' ? 'pt-20 md:pt-24' : ''}`}>
        {children}
      </main>
    </div>
  );
}
