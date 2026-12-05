import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Be_Vietnam_Pro, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BiWave · Sleep Science & Relaxation Toolkit",
  description:
    "Nền tảng theo dõi giấc ngủ, bảng kiểm y khoa đa tầng, không gian thư giãn 3D và tùy biến âm thanh Binaural 3D.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${plusJakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
