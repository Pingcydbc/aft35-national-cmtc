"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUp,
  BarChart3,
  Calendar,
  ChevronRight,
  Lock,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

interface SiteFooterProps {
  brandTitle: string;
  brandLogoUrl: string;
  hostName: string;
  dateRangeText: string;
  contactOrg: string;
  contactPhone: string;
  visitorToday: number;
  visitorTotal: number;
}

export function SiteFooter({
  brandTitle,
  brandLogoUrl,
  hostName,
  dateRangeText,
  contactOrg,
  contactPhone,
  visitorToday,
  visitorTotal,
}: SiteFooterProps) {
  const [showTop, setShowTop] = useState(false);
  const [stats, setStats] = useState({
    online: 1,
    today: visitorToday,
    total: visitorTotal,
  });

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 450);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncVisitors() {
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          online?: number;
          today?: number;
          total?: number;
        };
        if (!cancelled && typeof data.today === "number" && typeof data.total === "number") {
          setStats({
            online: Math.max(1, data.online ?? 1),
            today: data.today,
            total: data.total,
          });
        }
      } catch {
        // Ignore transient network errors
      }
    }

    void syncVisitors();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncVisitors();
      }
    }, 20000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void syncVisitors();
      }
    };

    const onPageHide = () => {
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([JSON.stringify({ action: "leave" })], {
          type: "application/json",
        });
        navigator.sendBeacon("/api/visitors", blob);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return (
    <footer className="mt-auto bg-gradient-to-b from-[var(--brand-900)] to-[var(--brand-950)] text-white/85 relative">
      <div className="footer-band" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Column 1: Event Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={brandLogoUrl || "/images/aft35-logo.png"}
                alt={brandTitle}
                className="w-12 h-12 rounded-full object-contain bg-white border border-[var(--accent-300)]/60"
              />
              <div>
                <div className="font-head font-bold text-lg text-white">
                  {brandTitle}
                </div>
                <div className="text-sm text-[var(--accent-300)]">{hostName}</div>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              การประชุมวิชาการองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.)
              ระดับชาติ ครั้งที่ 35 ประจำปีการศึกษา 2569 · สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่
            </p>
            <div className="inline-flex items-center gap-2 text-sm text-[var(--accent-300)]">
              <Calendar className="w-4 h-4" />
              <span>{dateRangeText} · สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="font-head font-semibold text-white mb-4">
              เมนูลัด
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/news", label: "ข่าวประชาสัมพันธ์" },
                { href: "/schedule", label: "กำหนดการ" },
                { href: "/competitions", label: "รายการแข่งขัน" },
                { href: "/documents?category=SOUVENIR", label: "สูจิบัตร" },
                { href: "/accommodation", label: "ที่พัก" },
                { href: "/contact", label: "ติดต่อผู้ประสานงาน" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-[var(--accent-300)] transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--accent-400)]" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Host Contact */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-head font-semibold text-white mb-4">
              ติดต่อสำนักงานอาชีวศึกษาจังหวัดเชียงใหม่
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-white/80">
              <MapPin className="w-4 h-4 text-[var(--accent-400)] shrink-0 mt-1" />
              <span>{contactOrg}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Phone className="w-4 h-4 text-[var(--accent-400)] shrink-0" />
              <a
                href={`tel:${contactPhone.replace(/[^0-9]/g, "")}`}
                className="text-white/85 hover:text-[var(--accent-300)] transition-colors"
              >
                {contactPhone}
              </a>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-emerald-200"
                title="ผู้ใช้งานที่กำลังเปิดเว็บอยู่ขณะนี้ (อัปเดตอัตโนมัติ)"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                ออนไลน์{" "}
                <strong className="text-white tabular-nums">
                  {stats.online.toLocaleString("th-TH")}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[var(--accent-400)]" />
                วันนี้{" "}
                <strong className="text-white tabular-nums">
                  {stats.today.toLocaleString("th-TH")}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[var(--accent-400)]" />
                ทั้งหมด{" "}
                <strong className="text-white tabular-nums">
                  {stats.total.toLocaleString("th-TH")}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar (with extra right padding so floating button never overlaps) */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65 sm:pr-14">
          <p>© 2569 สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่</p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-white/75 hover:text-[var(--accent-300)] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            สำหรับเจ้าหน้าที่ (Admin)
          </Link>
        </div>
      </div>

      {/* Back to Top Button (positioned cleanly above bottom edge) */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="กลับขึ้นด้านบน"
          className="fixed bottom-16 right-5 z-30 w-11 h-11 rounded-full bg-gradient-to-br from-[var(--accent-400)] to-[var(--accent-500)] hover:opacity-95 text-[var(--brand-950)] shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </footer>
  );
}
