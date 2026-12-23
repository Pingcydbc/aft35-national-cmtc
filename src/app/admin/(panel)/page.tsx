import Link from "next/link";
import {
  BedDouble,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  Images,
  Mail,
  MapPin,
  Newspaper,
  Trophy,
} from "lucide-react";
import { formatThaiDate } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {

  const [
    newsCount,
    compCount,
    venueCount,
    scheduleCount,
    accCount,
    docCount,
    photoCount,
    unreadMessages,
    recentMessages,
  ] = await Promise.all([
    prisma.news.count().catch(() => 0),
    prisma.competition.count().catch(() => 0),
    prisma.venue.count().catch(() => 0),
    prisma.scheduleItem.count().catch(() => 0),
    prisma.accommodation.count().catch(() => 0),
    prisma.documentItem.count().catch(() => 0),
    prisma.albumPhoto.count().catch(() => 0),
    prisma.contactMessage.count({ where: { isRead: false } }).catch(() => 0),
    prisma.contactMessage
      .findMany({ orderBy: { createdAt: "desc" }, take: 5 })
      .catch(() => []),
  ]);

  const cards = [
    { href: "/admin/competitions", label: "รายการแข่งขัน", count: compCount, icon: Trophy },
    { href: "/admin/venues", label: "สนามแข่งขัน", count: venueCount, icon: MapPin },
    { href: "/admin/schedule", label: "กำหนดการ", count: scheduleCount, icon: Calendar },
    { href: "/admin/news", label: "ข่าวประชาสัมพันธ์", count: newsCount, icon: Newspaper },
    { href: "/admin/gallery", label: "ภาพกิจกรรม", count: photoCount, icon: Images },
    { href: "/admin/accommodation", label: "ที่พัก", count: accCount, icon: BedDouble },
    { href: "/admin/documents", label: "เอกสาร/สูจิบัตร", count: docCount, icon: BookOpen },
    { href: "/admin/messages", label: "ข้อความยังไม่อ่าน", count: unreadMessages, icon: Mail },
    { href: "/admin/import", label: "นำเข้า/ส่งออก Excel", count: "XLSX", icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-8">
        <div>
          <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
            ภาพรวมระบบจัดการเว็บไซต์
          </h1>
          <p className="text-sm text-[var(--muted)]">
            จัดการข้อมูลข่าวสาร รายการแข่งขัน ที่พัก เอกสาร และข้อความติดต่อใน PostgreSQL
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 shadow-sm hover:border-[var(--brand-600)] transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs text-[var(--muted)]">{c.label}</div>
                  <div className="font-head font-bold text-2xl text-[var(--brand-900)] mt-1">
                    {c.count}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[var(--bg-tint-100)] text-[var(--brand-600)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
              ข้อความติดต่อล่าสุด
            </h2>
            <Link
              href="/admin/messages"
              className="text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
            >
              ดูทั้งหมด →
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">ยังไม่มีข้อความติดต่อ</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentMessages.map((m) => (
                <div
                  key={m.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <div className="font-semibold text-[var(--brand-900)]">
                      {m.subject}{" "}
                      {!m.isRead && (
                        <span className="ml-1 rounded-full bg-[var(--accent-400)] text-[var(--brand-950)] px-2 py-0.5 text-[10px] font-bold">
                          ใหม่
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      จาก {m.senderName} ({m.senderEmail})
                    </div>
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {formatThaiDate(m.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
    </div>
  );
}
