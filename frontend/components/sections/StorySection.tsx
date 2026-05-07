'use client';

import { useEffect, useRef, useState } from 'react';

export default function StorySection() {
  const [isVisible, setIsVisible] = useState(false);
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

  const steps = [
    {
      number: '01',
      title: 'Chọn hạt kỹ lưỡng',
      description: 'Nguồn nguyên liệu sạch, chọn lọc theo mẻ để giữ hương vị tự nhiên.',
      icon: '🌱',
      tone: 'from-primary-soft to-surface',
    },
    {
      number: '02',
      title: 'Ngâm – xay – lọc',
      description: 'Quy trình nhẹ nhàng giúp giữ độ thơm béo và vị ngọt tự nhiên của hạt.',
      icon: '🥛',
      tone: 'from-surface to-bg',
    },
    {
      number: '03',
      title: 'Đóng chai sạch',
      description: 'Đóng gói cẩn thận, ưu tiên độ tươi mới và trải nghiệm uống “nhẹ người”.',
      icon: '🫙',
      tone: 'from-primary-soft to-surface',
    },
  ];

  const highlights = [
    {
      title: 'Thuần thực vật',
      description: 'Vị thanh nhẹ, dễ uống mỗi ngày.',
      icon: '🌿',
    },
    {
      title: 'Tươi mới theo mẻ',
      description: 'Ưu tiên độ tươi ngon, hương vị rõ ràng.',
      icon: '🕊️',
    },
    {
      title: 'Không chất bảo quản',
      description: 'Tập trung vào nguyên liệu và quy trình.',
      icon: '✨',
    },
    {
      title: 'Giàu dưỡng chất tự nhiên',
      description: 'Vitamin, khoáng và chất béo tốt từ hạt.',
      icon: '💪',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="w-full bg-gradient-to-b from-bg via-surface to-bg py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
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

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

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

        .section-title {
          animation: slideDown 0.8s ease-out;
        }

        .section-subtitle {
          animation: slideDown 0.8s ease-out 0.1s both;
        }

        .step-item, .highlight-item {
          opacity: 0;
        }

        .step-item.visible {
          animation: slideInUp 0.7s ease-out forwards;
        }

        .highlight-item.visible {
          animation: fadeInUp 0.7s ease-out forwards;
        }

        .step-card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .step-card:hover {
          box-shadow: 0 20px 35px -5px rgba(125, 125, 35, 0.14);
        }

        .highlight-card {
          transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .highlight-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 18px 34px -14px rgba(125, 125, 35, 0.16);
        }

        @keyframes pulse-glow {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .icon-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .connecting-line {
          opacity: 0;
          animation: slideInUp 0.8s ease-out 0.3s both;
        }

        .timeline-rail {
          opacity: 0;
          animation: fadeIn 0.7s ease-out 0.2s both;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14 sm:mb-16 space-y-4">
          <div className="section-title inline-flex items-center gap-2 rounded-full border border-border bg-bg/60 px-4 py-2 text-xs font-semibold tracking-wide text-text-muted">
            <span className="inline-block h-2 w-2 rounded-full bg-primary" />
            Tươi mỗi ngày • Nhẹ nhàng cho cơ thể
          </div>
          <h2 className="section-title text-4xl sm:text-5xl lg:text-6xl font-light text-text">
            Quá trình
            <br />
            <span className="text-gradient font-light">
              chế biến
            </span>
          </h2>
          <p className="section-subtitle text-base sm:text-lg text-text-muted font-light max-w-2xl mx-auto leading-relaxed">
            Mỗi chai sữa hạt được làm từ quy trình gọn gàng, sạch và tỉ mỉ. Tập trung vào nguyên liệu và độ tươi để bạn uống ngon – uống “healthy” mỗi ngày.
          </p>
        </div>

        {/* Steps Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: quick pitch */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-border bg-bg/70 backdrop-blur supports-[backdrop-filter]:bg-bg/55 p-6 sm:p-8">
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">Một quy trình “nhẹ nhàng”</h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-text-muted">
                Từ khâu chọn hạt đến đóng chai, chúng tôi ưu tiên sự tinh gọn và sạch sẽ để giữ vị tự nhiên, dễ uống và phù hợp nhịp sống bận rộn.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {['Thuần thực vật', 'Tươi mỗi ngày', 'Chọn lọc kỹ', 'Không chất bảo quản'].map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center rounded-full border border-border bg-surface/60 px-3 py-1 text-xs font-semibold text-text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3">
                <a
                  href="#products"
                  className="inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-3 font-semibold text-[color:var(--bg)] hover:bg-primary-hover transition"
                >
                  Xem sản phẩm
                </a>
                <a
                  href="#benefits"
                  className="inline-flex items-center justify-center rounded-2xl border border-border bg-bg px-5 py-3 font-semibold text-text hover:border-primary transition"
                >
                  Xem lợi ích
                </a>
              </div>
            </div>
          </div>

          {/* Right: timeline */}
          <div className="lg:col-span-8 relative">
            <div className="absolute left-4 sm:left-6 top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-border to-transparent timeline-rail" />

            <div className="space-y-6 sm:space-y-7">
              {steps.map((step, index) => (
                <div
                  key={step.number}
                  className={`step-item ${isVisible ? 'visible' : ''}`}
                  style={{
                    animationDelay: isVisible ? `${index * 0.12}s` : '0s',
                  }}
                >
                  <div className="relative pl-12 sm:pl-16">
                    <div className="absolute left-0 top-6 flex items-center justify-center">
                      <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl border border-border bg-bg shadow-sm flex items-center justify-center">
                        <span className="text-xl sm:text-2xl icon-glow">{step.icon}</span>
                      </div>
                    </div>

                    <div className={`step-card rounded-3xl border border-border bg-gradient-to-br ${step.tone} p-6 sm:p-8 hover:border-primary`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold tracking-widest text-text-muted">
                            BƯỚC {step.number}
                          </p>
                          <h4 className="mt-2 text-lg sm:text-xl font-semibold">{step.title}</h4>
                        </div>
                        <span className="text-3xl sm:text-4xl font-light text-border leading-none">
                          {step.number}
                        </span>
                      </div>
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-text-muted">
                        {step.description}
                      </p>
                      <div className="mt-5 h-1.5 w-14 bg-gradient-to-r from-primary to-primary-soft rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div
          id="benefits"
          className="mt-14 sm:mt-16 rounded-3xl border border-border bg-gradient-to-b from-surface/70 to-bg p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-text-muted font-semibold">Lợi ích nổi bật</p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
                Healthy, nhưng vẫn ngon
              </h3>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {highlights.map((h, index) => (
              <div
                key={h.title}
                className={`highlight-item ${isVisible ? 'visible' : ''}`}
                style={{ animationDelay: isVisible ? `${index * 0.08 + 0.15}s` : '0s' }}
              >
                <div className="highlight-card h-full rounded-3xl border border-border bg-bg/70 p-5 hover:border-primary">
                  <div className="text-3xl">{h.icon}</div>
                  <p className="mt-3 font-semibold">{h.title}</p>
                  <p className="mt-1 text-sm text-text-muted leading-relaxed">{h.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
