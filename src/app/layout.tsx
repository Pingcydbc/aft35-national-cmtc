import type { Metadata, Viewport } from "next";
import { Prompt, Sarabun } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sarabun",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "อวท. ระดับชาติ ครั้งที่ 35 | วิทยาลัยเทคนิคเชียงใหม่",
    template: "%s | วิทยาลัยเทคนิคเชียงใหม่",
  },
  description:
    "เว็บไซต์ประชาสัมพันธ์การประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35 การแข่งขันทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะระยะสั้น โดย วิทยาลัยเทคนิคเชียงใหม่",
};

export const viewport: Viewport = {
  themeColor: "#05163f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${sarabun.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#f4f8ff] text-[#0f172a] antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#38bdf8] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#0a2463]"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        {children}
      </body>
    </html>
  );
}
