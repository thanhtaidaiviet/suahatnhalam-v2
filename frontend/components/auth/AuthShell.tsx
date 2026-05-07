import Link from 'next/link';
import type { ReactNode } from 'react';

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  backToHome?: boolean;
};

export default function AuthShell({ title, subtitle, children, footer, backToHome = true }: AuthShellProps) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-stone-100 via-[#f2efe7] to-emerald-50/60 py-12 px-4 sm:px-6 lg:px-8">
      {/* Subtle paper/linen texture */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.25] [background-image:radial-gradient(circle_at_1px_1px,rgba(120,113,108,0.25)_1px,transparent_0)] [background-size:18px_18px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(closest-side,rgba(16,185,129,0.35),transparent)] [background-position:0_0] [background-size:320px_320px]" />

      {/* Soft organic blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-[32rem] w-[32rem] rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[34rem] w-[34rem] rounded-full bg-stone-300/40 blur-3xl" />
      <div className="pointer-events-none absolute top-24 right-10 h-40 w-40 rounded-full bg-lime-200/30 blur-2xl" />

      <div className="relative mx-auto w-full max-w-md">
        {backToHome && (
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm text-stone-700 shadow-sm ring-1 ring-stone-200/70 backdrop-blur hover:bg-white transition-colors"
            >
              <span aria-hidden="true">←</span>
              Về trang chủ
            </Link>
          </div>
        )}

        <div className="rounded-[2.5rem] bg-white/90 p-8 shadow-xl ring-1 ring-stone-200/70 backdrop-blur sm:p-10">
          <div className="text-center">
            <h1 className="text-3xl font-serif text-emerald-950">{title}</h1>
            {subtitle ? <p className="mt-2 text-sm text-stone-600">{subtitle}</p> : null}
          </div>

          <div className="mt-8">{children}</div>

          {footer ? <div className="mt-8 text-center">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

