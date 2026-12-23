"use client";

import { useEffect, useState } from "react";

export type SiteTheme = "blue" | "pink";

const STORAGE_KEY = "aft35-theme-v2";

function applyTheme(theme: SiteTheme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage restriction
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", theme === "pink" ? "#240515" : "#05163f");
  }
}

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<SiteTheme>("pink");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "pink" || current === "blue") {
      setTheme(current);
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "pink" || saved === "blue") {
        setTheme(saved);
        applyTheme(saved);
      }
    } catch {
      // Ignore storage restriction
    }
  }, []);

  function selectTheme(next: SiteTheme) {
    setTheme(next);
    applyTheme(next);
  }

  return (
    <div
      role="group"
      aria-label="เปลี่ยนโทนสีเว็บไซต์"
      className="inline-flex items-center rounded-full border border-[var(--border-accent)] bg-[var(--bg-tint-50)] p-0.5 shadow-sm shrink-0"
    >
      <button
        type="button"
        onClick={() => selectTheme("pink")}
        aria-pressed={theme === "pink"}
        title="โทนสีชมพู ตามโลโก้"
        className={`inline-flex items-center gap-1.5 rounded-full transition-all whitespace-nowrap font-semibold ${
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs"
        } ${
          theme === "pink"
            ? "bg-gradient-to-r from-[#9d174d] via-[#db2777] to-[#f59e0b] text-white shadow-sm"
            : "text-[#334155] hover:text-[#9d174d]"
        }`}
      >
        <span
          className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#db2777] to-[#fbbf24] ring-1 ${
            theme === "pink" ? "ring-white/80" : "ring-[#f9a8d4]"
          }`}
        />
        {!compact && <span>ชมพู</span>}
      </button>

      <button
        type="button"
        onClick={() => selectTheme("blue")}
        aria-pressed={theme === "blue"}
        title="โทนสีน้ำเงิน-ฟ้า"
        className={`inline-flex items-center gap-1.5 rounded-full transition-all whitespace-nowrap font-semibold ${
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs"
        } ${
          theme === "blue"
            ? "bg-gradient-to-r from-[#0f3896] to-[#0284c7] text-white shadow-sm"
            : "text-[#334155] hover:text-[#0f3896]"
        }`}
      >
        <span
          className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#2563eb] to-[#22d3ee] ring-1 ${
            theme === "blue" ? "ring-white/80" : "ring-[#93c5fd]"
          }`}
        />
        {!compact && <span>น้ำเงิน</span>}
      </button>
    </div>
  );
}
