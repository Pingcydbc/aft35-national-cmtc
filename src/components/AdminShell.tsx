"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BedDouble,
  BookOpen,
  Calendar,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Newspaper,
  Trophy,
} from "lucide-react";
import { ThemeSwitcher } from "./ThemeSwitcher";

const NAV_ITEMS = [
  { href: "/admin", label: "ภาพรวมระบบ", icon: LayoutDashboard },
  { href: "/admin/import", label: "นำเข้า Excel", icon: FileSpreadsheet },
  { href: "/admin/competitions", label: "รายการแข่งขัน", icon: Trophy },
  { href: "/admin/venues", label: "สนามแข่งขัน", icon: MapPin },
  { href: "/admin/schedule", label: "กำหนดการ", icon: Calendar },
  { href: "/admin/news", label: "ข่าวประชาสัมพันธ์", icon: Newspaper },
  { href: "/admin/gallery", label: "ภาพกิจกรรม", icon: Images },
  { href: "/admin/accommodation", label: "ที่พัก", icon: BedDouble },
  { href: "/admin/documents", label: "เอกสาร/สูจิบัตร", icon: BookOpen },
  { href: "/admin/pages", label: "ตั้งค่าเว็บ & CMS", icon: FileText },
  { href: "/admin/messages", label: "ข้อความติดต่อ", icon: Mail },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-gradient-to-b from-[var(--brand-950)] via-[var(--brand-900)] to-[var(--brand-800)] text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10">
          <div className="font-head font-bold text-base text-[var(--accent-200)]">
            สอจ.เชียงใหม่ · Admin
          </div>
          <div className="text-xs text-white/70 mt-0.5 truncate">{adminName}</div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:block gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${active
                  ? "bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] text-[var(--brand-950)] font-semibold shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="px-2 pb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] text-white/70">โทนสี</span>
            <ThemeSwitcher compact />
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-white/80 hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4" />
            ดูหน้าเว็บไซต์หลัก
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-red-300 hover:bg-red-500/15"
          >
            <LogOut className="w-4 h-4" />
            ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full">{children}</main>
    </div>
  );
}
