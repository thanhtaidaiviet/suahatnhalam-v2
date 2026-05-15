'use client';

import Link from 'next/link';
import { ComponentType, SVGProps, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, Home, Menu, ShoppingBag, X } from 'lucide-react';
import AppImage from '@/components/common/AppImage';
import { useCartStore } from '@/store/cart';

const LOGO_ICON_URL = 'https://pub-80f363568dc644c4ab21965e90acf1e3.r2.dev/IconSuaHatNhaLam.png';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type NavItem = {
  href: string;
  label: string;
  active: boolean;
  icon: IconComponent;
  description: string;
};

function CartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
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

const homeNavItems: NavItem[] = [
  {
    href: '/',
    label: 'Trang chủ',
    active: true,
    icon: Home,
    description: 'Câu chuyện và sản phẩm nổi bật',
  },
  {
    href: '/products',
    label: 'Sản phẩm',
    active: false,
    icon: ShoppingBag,
    description: 'Xem tất cả sữa hạt hôm nay',
  },
];

export default function Header() {
  const { getItemsCount } = useCartStore();
  const itemsCount = getItemsCount();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === '/';
  const navItems: NavItem[] = isHome
    ? homeNavItems
    : [
        {
          href: '/',
          label: 'Trang chủ',
          active: pathname === '/',
          icon: Home,
          description: 'Câu chuyện và sản phẩm nổi bật',
        },
        {
          href: '/products',
          label: 'Sản phẩm',
          active: pathname?.startsWith('/products') ?? false,
          icon: ShoppingBag,
          description: 'Xem tất cả sữa hạt hôm nay',
        },
      ];

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={[
        'fixed left-0 right-0 top-0 z-50 transition-all duration-300',
        isHome ? 'bg-transparent' : 'bg-bg/95 border-b border-border/60 shadow-sm backdrop-blur-sm',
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
          animation: slideDown 0.25s ease-out;
        }
      `}</style>

      <div className="max-w-7xl mx-auto grid h-20 grid-cols-[auto_1fr_auto] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md transition-opacity duration-300 hover:opacity-90"
          aria-label="Trang chủ"
        >
          <AppImage
            src={LOGO_ICON_URL}
            alt="Sữa Hạt Nhà Làm"
            width={80}
            height={80}
            className="h-20 w-20 object-cover"
            fallback="S"
            objectFit="cover"
            priority
          />
          <span className="sr-only">Sữa Hạt Nhà Làm</span>
        </Link>

        {isHome ? (
          <nav className="hidden md:flex items-center justify-self-center bg-black/15 backdrop-blur-sm rounded-full px-1 py-1 border border-white/10">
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
          <nav className="hidden md:flex items-center justify-self-center bg-surface/70 backdrop-blur-sm rounded-full px-1 py-1 border border-border/50">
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

        <div className="flex items-center justify-end gap-3 sm:gap-4">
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
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-controls="mobile-menu"
            aria-expanded={isMenuOpen}
            className={[
              'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 md:hidden sm:h-10 sm:w-10',
              isHome
                ? 'border-white/10 bg-black/15 text-white backdrop-blur-sm hover:bg-black/25 focus-visible:ring-white/30 focus-visible:ring-offset-transparent'
                : 'border-border/60 bg-surface/50 text-text-muted hover:border-border hover:bg-surface hover:text-primary focus-visible:ring-primary/40 focus-visible:ring-offset-bg',
            ].join(' ')}
          >
            {isMenuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          className={[
            'fixed inset-x-0 bottom-0 top-20 z-40 flex flex-col overflow-y-auto md:hidden header-nav',
            isHome ? 'bg-black/35 backdrop-blur-sm' : 'bg-black/20 backdrop-blur-sm',
          ].join(' ')}
        >
          <div className="border-y border-border/70 bg-bg shadow-[0_20px_45px_-28px_rgba(31,31,22,0.55)]">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
              <nav className="space-y-2" aria-label="Menu mobile">
                {navItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={[
                        'group flex min-h-[64px] items-center gap-3 rounded-md border px-3 py-3 transition-all duration-200 active:scale-[0.99]',
                        item.active
                          ? 'border-primary/25 bg-primary-soft text-text shadow-sm'
                          : 'border-border/70 bg-surface/50 text-text hover:border-primary/30 hover:bg-surface',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors',
                          item.active ? 'bg-primary text-bg' : 'bg-bg text-primary group-hover:bg-primary-soft',
                        ].join(' ')}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-tight">{item.label}</span>
                        <span className="mt-1 block text-xs leading-snug text-text-muted">{item.description}</span>
                      </span>
                      <ArrowRight
                        className={[
                          'h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5',
                          item.active ? 'text-primary' : 'text-text-muted',
                        ].join(' ')}
                      />
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          <button
            type="button"
            aria-label="Đóng lớp menu"
            className="min-h-[160px] flex-1 w-full"
            onClick={() => setIsMenuOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
