'use client';

import Link from 'next/link';
import { useCartStore } from '@/store/cart';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import AppImage from '@/components/common/AppImage';

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8.25 8.5a3.75 3.75 0 0 1 7.5 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7.1 20.25h9.8c1.05 0 1.93-.78 2.06-1.82l1-8.25A2.1 2.1 0 0 0 17.88 7.8H6.12A2.1 2.1 0 0 0 4.04 10.18l1 8.25c.13 1.04 1.01 1.82 2.06 1.82Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const homeNavItems = [
  { href: '/', label: 'Trang chủ', active: true },
  { href: '/products', label: 'Sản phẩm', active: false },
];

export default function Header() {
  const { getItemsCount } = useCartStore();
  const itemsCount = getItemsCount();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === '/';
  const navItems = isHome
    ? homeNavItems
    : [
        { href: '/', label: 'Trang chủ', active: pathname === '/' },
        { href: '/products', label: 'Sản phẩm', active: pathname === '/products' },
      ];

  return (
    <header
      className={[
        'absolute left-0 right-0 top-0 z-50 transition-all duration-300 md:fixed',
        isHome
          ? 'bg-transparent'
          : 'bg-bg border-b border-border/60 shadow-sm',
      ].join(' ')}
    >
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .header-nav {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>

      <div
        className={[
          'max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8',
          isHome ? 'h-[76px] md:h-20' : 'h-20 md:h-24',
        ].join(' ')}
      >
        <Link
          href="/"
          className={[
            'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full transition-opacity duration-300 hover:opacity-90 md:rounded-none',
            isHome ? 'h-[64px] w-[64px] md:h-16 md:w-16' : 'h-[68px] w-[68px] md:h-20 md:w-20',
          ].join(' ')}
          aria-label="Trang chủ"
        >
          <AppImage
            src="/logo-shnl.png"
            alt="Sữa Hạt Nhà Làm"
            width={100}
            height={110}
            className={[
              'object-contain',
              isHome ? 'h-[60px] w-[60px] md:h-16 md:w-16' : 'h-16 w-16 md:h-[76px] md:w-[76px]',
            ].join(' ')}
            objectFit="contain"
            priority
          />
          <span className="sr-only">Sữa Hạt Nhà Làm</span>
        </Link>

        {isHome ? (
          <nav className="hidden md:flex items-center bg-black/15 backdrop-blur-sm rounded-full px-1 py-1 border border-white/10">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={[
                  'px-4 py-1.5 rounded-full text-sm transition-all duration-200',
                  item.active
                    ? 'bg-primary text-white font-medium'
                    : 'text-white/90 hover:text-white hover:bg-white/10',
                ].join(' ')}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : (
          <nav className="hidden md:flex items-center bg-surface/70 backdrop-blur-sm rounded-full px-1 py-1 border border-border/50">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={[
                  'px-4 py-1.5 rounded-full text-sm transition-all duration-200',
                  item.active
                    ? 'bg-primary-soft text-text font-medium'
                    : 'text-text-muted hover:text-primary hover:bg-surface',
                ].join(' ')}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/cart"
            aria-label={`Giỏ hàng${itemsCount > 0 ? `: ${itemsCount} sản phẩm` : ''}`}
            className={[
              'relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:h-10 sm:w-10',
              isHome
                ? 'text-white bg-black/15 border border-white/10 backdrop-blur-sm hover:bg-black/25 focus-visible:ring-white/30 focus-visible:ring-offset-transparent'
                : 'text-text-muted bg-surface/50 border border-border/60 hover:bg-surface hover:border-border hover:text-primary focus-visible:ring-primary/40 focus-visible:ring-offset-bg',
            ].join(' ')}
          >
            <CartIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            {itemsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-primary text-bg text-[11px] rounded-full flex items-center justify-center font-semibold border-2 border-bg leading-none">
                {itemsCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={[
              'inline-flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors md:hidden',
              isHome
                ? 'text-white hover:text-white/80'
                : 'text-text-muted hover:text-primary',
            ].join(' ')}
          >
            {isMenuOpen ? '✕' : '≡'}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          className={[
            'md:hidden header-nav border-t px-4 py-4',
            isHome
              ? 'bg-black/40 border-white/20 backdrop-blur-sm'
              : 'bg-bg border-border',
          ].join(' ')}
        >
          <nav className="flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={
                  isHome
                    ? 'text-white/90 font-light hover:text-white transition-colors'
                    : 'text-text-muted font-light hover:text-primary transition-colors'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
