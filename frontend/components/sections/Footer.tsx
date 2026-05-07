'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setEmail('');
      setSubmitted(false);
    }, 3000);
  };

  return (
    <footer className="w-full bg-gradient-to-b from-bg via-surface to-bg border-t border-border">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .footer-section {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }

        .footer-section:nth-child(1) { animation-delay: 0s; }
        .footer-section:nth-child(2) { animation-delay: 0.1s; }
        .footer-section:nth-child(3) { animation-delay: 0.2s; }
        .footer-section:nth-child(4) { animation-delay: 0.3s; }

        .social-link {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .social-link:hover {
          transform: translateY(-6px) scale(1.1);
          filter: drop-shadow(0 8px 16px rgba(125, 125, 35, 0.18));
        }

        .footer-link {
          transition: all 0.3s ease;
          position: relative;
        }

        .footer-link:after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 1.5px;
          background: linear-gradient(to right, var(--primary), var(--primary-soft));
          transition: width 0.3s ease;
        }

        .footer-link:hover:after {
          width: 100%;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .footer-bottom {
          animation: slideUp 0.6s ease-out 0.4s both;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 md:gap-10 mb-16">
          {/* Brand */}
          <div className="footer-section space-y-6">
            <div>
              <h3 className="text-2xl font-light text-text mb-2">
                Sữa Hạt
                <br />
                <span className="text-primary font-medium">Handmade</span>
              </h3>
              <p className="text-sm text-text-muted font-light mt-1">
                Tốt cho cơ thể, tốt cho môi trường
              </p>
            </div>
            <p className="text-text-muted font-light text-sm leading-relaxed max-w-xs">
              Sữa hạt nguyên chất, handmade mỗi ngày. Không đường, không chất bảo quản. Cam kết chất lượng 100%.
            </p>

            {/* Social Links */}
            <div className="flex gap-4">
              <a
                href="#"
                className="social-link text-3xl"
                title="Instagram"
                aria-label="Instagram"
              >
                📷
              </a>
              <a
                href="#"
                className="social-link text-3xl"
                title="Zalo"
                aria-label="Zalo"
              >
                💬
              </a>
              <a
                href="#"
                className="social-link text-3xl"
                title="Facebook"
                aria-label="Facebook"
              >
                👥
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="footer-section">
            <h4 className="font-semibold text-text mb-6 text-lg">
              Sản phẩm
            </h4>
            <ul className="space-y-3.5">
              <li>
                <Link
                  href="/products"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Sữa Hạnh Nhân
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Sữa Đậu Nành
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Sữa Dừa Non
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Bộ Combo
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="footer-section">
            <h4 className="font-semibold text-text mb-6 text-lg">
              Hỗ trợ
            </h4>
            <ul className="space-y-3.5">
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Câu hỏi thường gặp
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Chính sách vận chuyển
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
                >
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-section">
            <h4 className="font-semibold text-text mb-6 text-lg">
              Nhận thông tin
            </h4>
            <p className="text-text-muted font-light text-sm mb-5">
              Đăng ký nhận khuyến mãi, cập nhật sản phẩm mới và thông tin sự kiện.
            </p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                placeholder="Nhập email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 sm:py-3 border border-border rounded-lg text-sm font-light focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-text-muted/70 bg-bg transition-all"
              />
              <button
                type="submit"
                className={`w-full px-4 py-2.5 sm:py-3 text-sm font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${
                  submitted
                    ? 'bg-green-500 text-white'
                    : 'bg-primary text-[color:var(--bg)] hover:bg-primary-hover hover:shadow-lg'
                }`}
              >
                {submitted ? '✓ Đã đăng ký' : 'Đăng ký'}
              </button>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent mb-10" />

        {/* Bottom Footer */}
        <div className="footer-bottom flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-text-muted font-light">
          <p>
            © 2024 Sữa Hạt Handmade. <span className="hidden sm:inline">All rights reserved.</span>
          </p>
          <div className="flex gap-8 md:gap-6">
            <Link
              href="#"
              className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
            >
              Chính sách bảo mật
            </Link>
            <Link
              href="#"
              className="footer-link text-text-muted font-light text-sm hover:text-primary transition-colors"
            >
              Điều khoản sử dụng
            </Link>
          </div>
        </div>

        {/* Footer bottom accent */}
        <div className="mt-12 pt-8 text-center">
          <p className="text-xs uppercase tracking-widest text-text-muted/70 font-semibold">
            Handmade • Premium • Natural
          </p>
        </div>
      </div>
    </footer>
  );
}
