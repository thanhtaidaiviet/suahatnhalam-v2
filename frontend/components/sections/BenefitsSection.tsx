'use client';

import { useEffect, useRef, useState } from 'react';
import { benefitsApi, type Benefit } from '@/lib/api/cms-api';

export default function BenefitsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const el = sectionRef.current;
    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
    };
  }, []);

  useEffect(() => {
    const fetchBenefits = async () => {
      try {
        const data = await benefitsApi.getAll();
        const list: Benefit[] = Array.isArray(data) ? data : (data as unknown as { data?: Benefit[] })?.data || [];
        if (list.length > 0) {
          setBenefits(list);
          return;
        }

        // If CMS returns empty, show fallback so UI isn't blank.
        const fallback: Benefit[] = [
          {
            title: 'Tốt cho da',
            description: 'Giàu chất chống oxy hóa giúp da khỏe, sáng mịn và mềm mại',
            icon: '✨',
            order: 0,
            isActive: true,
          },
          {
            title: 'Giàu dinh dưỡng',
            description: 'Chứa vitamin, khoáng chất và protein tự nhiên từ hạt nguyên chất',
            icon: '💪',
            order: 1,
            isActive: true,
          },
          {
            title: 'Thanh lọc cơ thể',
            description: 'Giúp tiêu hóa tốt, thanh lọc độc tố và cải thiện sức khỏe',
            icon: '🍃',
            order: 2,
            isActive: true,
          },
          {
            title: 'Tốt cho tim mạch',
            description: 'Chứa chất xơ và axit béo không bão hòa tốt cho sức khỏe',
            icon: '❤️',
            order: 3,
            isActive: true,
          },
        ];
        setBenefits(fallback);
      } catch (error) {
        // console.error('Failed to load benefits:', error);
        // Fallback benefits
        const fallback: Benefit[] = [
          {
            title: 'Tốt cho da',
            description: 'Giàu chất chống oxy hóa giúp da khỏe, sáng mịn và mềm mại',
            icon: '✨',
            order: 0,
            isActive: true,
          },
          {
            title: 'Giàu dinh dưỡng',
            description: 'Chứa vitamin, khoáng chất và protein tự nhiên từ hạt nguyên chất',
            icon: '💪',
            order: 1,
            isActive: true,
          },
          {
            title: 'Thanh lọc cơ thể',
            description: 'Giúp tiêu hóa tốt, thanh lọc độc tố và cải thiện sức khỏe',
            icon: '🍃',
            order: 2,
            isActive: true,
          },
          {
            title: 'Tốt cho tim mạch',
            description: 'Chứa chất xơ và axit béo không bão hòa tốt cho sức khỏe',
            icon: '❤️',
            order: 3,
            isActive: true,
          },
        ];
        setBenefits(fallback);
      }
    };

    fetchBenefits();
  }, []);

  return (
    <section
      id="benefits"
      ref={sectionRef}
      className="w-full bg-gradient-to-b from-white via-surface to-white py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scaleUp {
          0% {
            opacity: 0;
            transform: scale(0.95);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        .section-title {
          animation: slideDown 0.8s ease-out;
        }

        .section-subtitle {
          animation: slideDown 0.8s ease-out 0.1s both;
        }

        .benefit-card {
          opacity: 0;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .benefit-card.visible {
          animation: fadeInUp 0.7s ease-out forwards;
        }

        .benefit-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 25px 40px -5px rgba(201, 99, 123, 0.12);
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20 space-y-4">
          <h2 className="section-title text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900">
            Những lợi ích
            <br />
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent font-light">
              tuyệt vời
            </span>
          </h2>
          <p className="section-subtitle text-base sm:text-lg text-gray-600 font-light max-w-2xl mx-auto leading-relaxed">
            Sữa hạt handmade của chúng tôi không chỉ ngon mà còn mang đến nhiều lợi ích sức khỏe cho cơ thể bạn
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5">
          {benefits.map((benefit, index) => (
            <div
              key={benefit._id || index}
              className={`benefit-card ${isVisible ? 'visible' : ''}`}
              style={{
                animationDelay: isVisible ? `${index * 0.1}s` : '0s',
              }}
            >
              {/*
                Some CMS payloads may include an optional `bgGradient` string (Tailwind gradient classes).
                We keep it optional so the UI can be customized per-benefit without breaking typing.
              */}
              <div
                className={`h-full rounded-3xl p-8 sm:p-10 border border-border bg-gradient-to-br ${
                  (benefit as unknown as { bgGradient?: string }).bgGradient || 'from-primary-soft to-surface'
                } hover:border-primary`}
              >
                {/* Icon */}
                <div className="benefit-icon text-5xl sm:text-6xl mb-6">
                  {benefit.icon}
                </div>

                {/* Title */}
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4">
                  {benefit.title}
                </h3>

                {/* Description */}
                <p className="text-gray-700 font-light text-sm sm:text-base leading-relaxed mb-6">
                  {benefit.description}
                </p>

                {/* Decorative line */}
                <div className="h-1 w-8 bg-gradient-to-r from-primary to-primary-soft rounded-full" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center space-y-6">
          <p className="text-gray-600 font-light text-base sm:text-lg max-w-2xl mx-auto">
            Mỗi thành phần được chọn lọc cẩn thận để mang lại sức khỏe tối ưu cho bạn
          </p>
          <div className="h-1 w-16 bg-gradient-to-r from-primary to-primary-soft rounded-full mx-auto" />
        </div>
      </div>
    </section>
  );
}
