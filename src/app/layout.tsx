import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Be_Vietnam_Pro, Fraunces } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

/**
 * Fraunces: Organic Old-Style soft serif inspired by vintage letterpress & Garamond (Aquifer aesthetic),
 * with full official Vietnamese diacritic support (no fallback/broken accents).
 */
const fraunces = Fraunces({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BiWave · Không gian Khoa học Giấc ngủ & Thư giãn",
  description:
    "Nền tảng theo dõi giấc ngủ, bảng kiểm y khoa đa tầng, không gian thư giãn 3D và tùy biến âm thanh Binaural dịch tần Stereo.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
