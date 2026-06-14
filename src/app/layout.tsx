import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://honssulbar.local";
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "혼술바 | Honssulbar",
    template: "%s · 혼술바",
  },
  description:
    "혼자 술 마시기 좋은 바를 지도에서 찾고, 동행을 구하고, 포인트로 할인받는 플랫폼. 홍대·강남·이태원의 혼술 친화 바를 실시간 남녀 비율과 혼잡도로 확인하세요.",
  keywords: ["혼술", "혼술바", "혼술집", "홍대 바", "강남 바", "이태원 위스키", "동행", "1인 술집"],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: "혼술바",
    title: "혼술바 | 혼자 가기 좋은 바 찾기",
    description: "지도에서 혼술 친화 바 탐색 · 실시간 남녀 비율 · 동행 채팅",
  },
  twitter: {
    card: "summary_large_image",
    title: "혼술바",
    description: "혼자 가기 좋은 바를 지도에서 찾아보세요",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-neutral-950 text-white`}
      >
        {children}
        <BottomNav />
        {ADSENSE_CLIENT && (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  );
}
