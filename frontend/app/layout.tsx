import type { Metadata } from "next";
import { Inter, Phudu, Outfit } from "next/font/google";
import "./globals.css";
import Layout from "@/components/layout/Layout";
import ToastProvider from "@/components/common/ToastProvider";
import Script from "next/script";

const logoIconUrl = "https://pub-80f363568dc644c4ab21965e90acf1e3.r2.dev/IconSuaHatNhaLam.png";
const faviconUrl = "/favicon.png";
const faviconIcoUrl = "/favicon.ico";

const fontSecondary = Inter({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-secondary",
  display: "swap",
  preload: true,
});

const fontPrimary = Phudu({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-primary",
  display: "swap",
  preload: true,
});

const fontFallback = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fallback",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "Sữa Hạt Handmade - Tự nhiên, Nguyên Chất, Tốt Cho Sức Khỏe",
  description: "Sữa hạt handmade được sản xuất mỗi ngày. Không đường tinh luyện, không chất bảo quản, giàu dinh dưỡng tự nhiên. Tốt cho da, cho tim mạch, cho sức khỏe toàn diện.",
  icons: {
    icon: [
      { url: faviconIcoUrl, type: "image/x-icon" },
      { url: faviconUrl, type: "image/png" },
    ],
    shortcut: faviconIcoUrl,
    apple: logoIconUrl,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-K2E2H0L3SQ";

  return (
    <html lang="vi" className={`${fontPrimary.variable} ${fontSecondary.variable} ${fontFallback.variable}`}>
      <body className="font-secondary">
        <ToastProvider />
        <Layout>
          {children}
        </Layout>

        {/* Google Analytics (gtag.js) */}
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}

