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
    default: "อวท. ระดับชาติ ครั้งที่ 35 | สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
    template: "%s | สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
  },
  description:
    "เว็บไซต์ประชาสัมพันธ์การประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35 การแข่งขันทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะระยะสั้น โดย สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
  icons: {
    icon: [{ url: "/icon.png?v=3", type: "image/png", sizes: "128x128" }],
    shortcut: [{ url: "/icon.png?v=3", type: "image/png" }],
    apple: [{ url: "/images/aft35-logo.png?v=3", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#240515",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("aft35-theme-v2");if(t==="pink"||t==="blue"){document.documentElement.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute("content",t==="pink"?"#240515":"#05163f");}}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      data-theme="pink"
      suppressHydrationWarning
      className={`${prompt.variable} ${sarabun.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink)] antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-400)] focus:px-4 focus:py-2 focus:font-semibold focus:text-[var(--brand-900)]"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        {children}
      </body>
    </html>
  );
}
