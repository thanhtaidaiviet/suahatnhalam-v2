import type { Metadata } from "next";
import { Inter, Phudu } from "next/font/google";
import "./globals.css";
import Layout from "@/components/layout/Layout";
import ToastProvider from "@/components/common/ToastProvider";

const fontSecondary = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-secondary",
  display: "swap",
});

const fontPrimary = Phudu({
  subsets: ["latin", "vietnamese"],
  variable: "--font-primary",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sữa Hạt Handmade - Tự nhiên, Nguyên Chất, Tốt Cho Sức Khỏe",
  description: "Sữa hạt handmade được sản xuất mỗi ngày. Không đường tinh luyện, không chất bảo quản, giàu dinh dưỡng tự nhiên. Tốt cho da, cho tim mạch, cho sức khỏe toàn diện.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${fontPrimary.variable} ${fontSecondary.variable}`}>
      <body className="font-secondary">
        <ToastProvider />
        <Layout>
          {children}
        </Layout>
      </body>
    </html>
  );
}
