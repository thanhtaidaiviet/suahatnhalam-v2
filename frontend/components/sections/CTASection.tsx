'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function CTASection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-bg py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes floatUp {
          0% {
            opacity: 0;
            transform: translateY(60px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .cta-title {
          animation: slideUp 0.8s ease-out;
        }

        .cta-subtitle {
          animation: slideUp 0.8s ease-out 0.1s both;
        }

        .cta-button {
          animation: floatUp 0.8s ease-out 0.2s both;
        }

        .cta-secondary {
          animation: slideUp 0.8s ease-out 0.3s both;
        }

        .glow-effect {
          animation: fadeIn 1.5s ease-in-out;
        }

        @keyframes subtle-pulse {
          0%, 100% {
            box-shadow: 0 0 30px -10px rgba(125, 125, 35, 0.26);
          }
          50% {
            box-shadow: 0 0 40px -5px rgba(125, 125, 35, 0.42);
          }
        }

        .pulse-button {
          animation: subtle-pulse 3s ease-in-out infinite;
        }
      `}</style>

      {/* Decorative elements */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-soft to-transparent rounded-full opacity-30 blur-3xl -z-10 glow-effect" />
      <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-gradient-to-br from-surface to-transparent rounded-full opacity-50 blur-3xl -z-10 glow-effect" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Content */}
        <div className="space-y-8">
          {/* Title */}
          <h2 className="cta-title text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light text-text leading-tight">
            Bắt đầu sống
            <br />
            <span className="text-gradient font-light">
              healthy
            </span>
            <br />
            <span className="text-text font-light">từ hôm nay</span>
          </h2>

          {/* Subtitle */}
          <p className="cta-subtitle text-base sm:text-lg lg:text-xl text-text-muted font-light max-w-3xl mx-auto leading-relaxed">
            Hãy tham gia cùng hàng nghìn khách hàng đang yêu thích sữa hạt handmade. Sức khỏe bắt đầu từ những lựa chọn nhỏ hôm nay.
          </p>

          {/* Decorative line */}
          <div className="flex justify-center items-center gap-4 pt-6">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
            <div className="text-xs uppercase tracking-widest text-text-muted font-semibold">
              Nguyên chất • Đặc biệt • Handmade
            </div>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
          </div>

          {/* Buttons */}
          <div className="cta-button flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="#products"
              className="group relative pulse-button px-10 sm:px-12 py-4 sm:py-4.5 text-base sm:text-lg font-semibold text-[color:var(--bg)] bg-primary rounded-full overflow-hidden transition-all duration-300 hover:bg-primary-hover"
            >
              <div className="absolute inset-0 bg-primary-hover opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center justify-center gap-2">
                Đặt hàng ngay
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </span>
            </Link>

            <Link
              href="#products"
              className="group px-10 sm:px-12 py-4 sm:py-4.5 text-base sm:text-lg font-semibold text-primary bg-bg border-2 border-border rounded-full hover:border-primary hover:bg-primary-soft transition-all duration-300 transform"
            >
              Xem sản phẩm
            </Link>
          </div>

          {/* Additional info */}
          <div className="cta-secondary pt-6 space-y-3">
            <div className="flex justify-center items-center gap-2 text-sm text-text-muted font-light">
              <svg
                className="w-5 h-5 text-primary"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
              Miễn phí vận chuyển cho đơn hàng từ 200.000₫
            </div>
            <div className="flex justify-center items-center gap-2 text-sm text-text-muted font-light">
              <svg
                className="w-5 h-5 text-primary"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
              Bảo hành chất lượng 100% hoặc hoàn tiền
            </div>
            <div className="flex justify-center items-center gap-2 text-sm text-text-muted font-light">
              <svg
                className="w-5 h-5 text-primary"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
              Giao hàng nhanh trong 24-48 giờ tại TP.HCM
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
