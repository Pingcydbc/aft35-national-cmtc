"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Menu,
  Phone,
  X,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { ThemeSwitcher } from "./ThemeSwitcher";

interface SiteHeaderProps {
  brandTitle: string;
  brandSubtitle: string;
  brandLogoUrl: string;
  tickerLabel: string;
  tickerText: string;
  tickerUrl: string;
}

export function SiteHeader({
  brandTitle,
  brandSubtitle,
  brandLogoUrl,
  tickerLabel,
  tickerText,
  tickerUrl,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="w-full">
      {/* Announcement Topbar */}
      <div
        role="region"
        aria-label="ประกาศสำคัญ"
        className="bg-gradient-to-r from-[var(--brand-950)] via-[var(--brand-800)] to-[var(--brand-950)] text-white/90 border-b border-white/10 min-h-[40px] flex items-center"
      >
        <div className="max-w-7xl mx-auto px-4 w-full flex items-center gap-3 overflow-hidden py-1.5 text-sm">
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] px-3 py-0.5 text-xs font-bold text-[var(--brand-950)] shadow-sm">
            <Megaphone className="w-3.5 h-3.5" />
            {tickerLabel}
          </span>
          <div className="flex-1 overflow-hidden">
            <Link
              href={tickerUrl || "/documents"}
              className="ticker-track hover:text-[var(--accent-200)] transition-colors whitespace-nowrap"
            >
              <span className="pr-16 inline-flex items-center gap-2">
                {tickerText}
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-300)]" />
              </span>
              <span className="pr-16 inline-flex items-center gap-2" aria-hidden="true">
                {tickerText}
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-300)]" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Main Navbar */}
      <nav
        className={`sticky top-0 z-40 w-full transition-all duration-200 backdrop-blur-xl border-b ${scrolled
          ? "bg-white/92 shadow-md border-[var(--border-accent)] py-2"
          : "bg-white/92 border-[var(--border-subtle)] py-3"
          }`}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-[var(--brand-950)] via-[var(--brand-600)] to-[var(--accent-400)] absolute top-0 left-0 right-0" />
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 min-w-0 group">
            <img
              src={brandLogoUrl || "/images/aft35-logo.jpg"}
              alt={brandTitle}
              className={`rounded-full object-contain bg-white ring-1 ring-[var(--border-accent)] transition-all shrink-0 ${scrolled ? "w-10 h-10" : "w-11 h-11"
                }`}
            />
            <div className="min-w-0">
              <div className="font-head font-bold text-[var(--brand-900)] text-base sm:text-lg leading-tight truncate group-hover:text-[var(--brand-600)]">
                {brandTitle}
              </div>
              <div className="hidden sm:block text-xs text-[var(--muted)] truncate max-w-[240px]">
                {brandSubtitle}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            <NavLink href="/" active={isActive("/")}>
              หน้าแรก
            </NavLink>
            <NavLink href="/news" active={isActive("/news")}>
              ข่าวสาร
            </NavLink>
            <NavLink href="/schedule" active={isActive("/schedule")}>
              กำหนดการ
            </NavLink>

            {/* Dropdown: การแข่งขัน */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("comp")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "comp" ? null : "comp")
                }
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[15px] font-medium transition-colors ${isActive("/competitions") || isActive("/venues")
                  ? "text-[var(--brand-900)] font-semibold bg-[var(--bg-tint-100)]"
                  : "text-[var(--ink)] hover:text-[var(--brand-600)] hover:bg-[var(--bg-tint-50)]"
                  }`}
              >
                การแข่งขัน
                <ChevronDown className="w-4 h-4 opacity-70" />
              </button>
              {openDropdown === "comp" && (
                <div className="absolute left-0 top-full pt-1 w-52 z-50">
                  <div className="rounded-xl bg-white shadow-xl border border-[var(--border-subtle)] py-1.5">
                    <DropdownLink href="/competitions">รายการแข่งขัน</DropdownLink>
                    <DropdownLink href="/venues">สนามแข่งขัน</DropdownLink>
                  </div>
                </div>
              )}
            </div>

            <NavLink href="/documents" active={isActive("/documents")}>
              สูจิบัตร/เอกสาร
            </NavLink>
            <NavLink href="/accommodation" active={isActive("/accommodation")}>
              ที่พัก
            </NavLink>

            {/* Dropdown: ข้อมูลเพิ่มเติม */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("more")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === "more" ? null : "more")
                }
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[15px] font-medium transition-colors ${isActive("/gallery") || isActive("/info")
                  ? "text-[var(--brand-900)] font-semibold bg-[var(--bg-tint-100)]"
                  : "text-[var(--ink)] hover:text-[var(--brand-600)] hover:bg-[var(--bg-tint-50)]"
                  }`}
              >
                ข้อมูลเพิ่มเติม
                <ChevronDown className="w-4 h-4 opacity-70" />
              </button>
              {openDropdown === "more" && (
                <div className="absolute right-0 top-full pt-1 w-64 z-50">
                  <div className="rounded-xl bg-white shadow-xl border border-[var(--border-subtle)] py-1.5">
                    <DropdownLink href="/gallery">ภาพกิจกรรม</DropdownLink>
                    <DropdownLink href="/info/about">เกี่ยวกับการจัดงาน</DropdownLink>
                    <DropdownLink href="/info/souvenir-shirt">
                      เสื้อและเข็มที่ระลึก
                    </DropdownLink>
                    <DropdownLink href="/info/expense-guide">
                      การเบิกค่าใช้จ่ายในการดำเนินงาน
                    </DropdownLink>
                    <DropdownLink href="/info/travel">
                      การเดินทางมาจังหวัดเชียงใหม่
                    </DropdownLink>
                    <DropdownLink href="/info/tourism">
                      ท่องเที่ยวและของดีเมืองเชียงใหม่
                    </DropdownLink>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/contact"
              className="btn-shine ml-1.5 inline-flex items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[var(--brand-800)] via-[var(--brand-600)] to-[var(--brand-500)] hover:opacity-95 text-white font-semibold px-4 py-2 text-sm shadow-sm transition-all whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              ติดต่อ
            </Link>

            <div className="ml-1">
              <ThemeSwitcher />
            </div>
          </div>

          {/* Mobile Controls (Theme Switcher + Menu Toggle) */}
          <div className="lg:hidden flex items-center gap-2 shrink-0">
            <ThemeSwitcher compact />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="เปิด/ปิดเมนู"
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--brand-900)] hover:bg-[var(--bg-tint-50)]"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[var(--border-subtle)] bg-white px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-3 pb-2 mb-1 border-b border-[var(--border-subtle)]">
              <span className="text-xs font-semibold text-[var(--muted)]">
                โทนสีเว็บไซต์
              </span>
              <ThemeSwitcher />
            </div>
            <MobileLink href="/">หน้าแรก</MobileLink>
            <MobileLink href="/news">ข่าวสาร</MobileLink>
            <MobileLink href="/schedule">กำหนดการ</MobileLink>
            <MobileLink href="/competitions">รายการแข่งขัน</MobileLink>
            <MobileLink href="/venues">สนามแข่งขัน</MobileLink>
            <MobileLink href="/documents">สูจิบัตร/เอกสาร</MobileLink>
            <MobileLink href="/accommodation">ที่พัก</MobileLink>
            <MobileLink href="/gallery">ภาพกิจกรรม</MobileLink>
            <div className="pt-2 pb-1 text-xs font-semibold text-[var(--muted)] px-3">
              ข้อมูลเพิ่มเติม
            </div>
            <MobileLink href="/info/about">เกี่ยวกับการจัดงาน</MobileLink>
            <MobileLink href="/info/souvenir-shirt">เสื้อและเข็มที่ระลึก</MobileLink>
            <MobileLink href="/info/expense-guide">
              การเบิกค่าใช้จ่ายในการดำเนินงาน
            </MobileLink>
            <MobileLink href="/info/travel">การเดินทางมาจังหวัดเชียงใหม่</MobileLink>
            <MobileLink href="/info/tourism">ท่องเที่ยวและของดีเมืองเชียงใหม่</MobileLink>
            <div className="pt-2">
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 w-full rounded-[10px] bg-gradient-to-r from-[var(--brand-800)] via-[var(--brand-600)] to-[var(--brand-500)] text-white font-semibold py-2.5"
              >
                <Phone className="w-4 h-4" />
                ติดต่อผู้ประสานงาน
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`relative px-3 py-2 rounded-lg text-[15px] font-medium transition-colors whitespace-nowrap ${active
        ? "text-[var(--brand-900)] bg-[var(--bg-tint-100)] font-semibold after:content-[''] after:absolute after:left-3 after:right-3 after:bottom-0.5 after:h-0.5 after:bg-gradient-to-r after:from-[var(--brand-600)] after:to-[var(--accent-400)] after:rounded-full"
        : "text-[var(--ink)] hover:text-[var(--brand-600)] hover:bg-[var(--bg-tint-50)]"
        }`}
    >
      {children}
    </Link>
  );
}

function DropdownLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block px-4 py-2 text-sm text-[var(--ink)] hover:bg-[var(--bg-tint-50)] hover:text-[var(--brand-600)] transition-colors"
    >
      {children}
    </Link>
  );
}

function MobileLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg-tint-50)] hover:text-[var(--brand-600)]"
    >
      {children}
    </Link>
  );
}
