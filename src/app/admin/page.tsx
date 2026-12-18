import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BedDouble,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  Mail,
  MapPin,
  Newspaper,
  Trophy,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { formatThaiDate } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [
    newsCount,
    compCount,
    venueCount,
    scheduleCount,
    accCount,
    docCount,
    unreadMessages,
    recentMessages,
  ] = await Promise.all([
    prisma.news.count().catch(() => 0),
    prisma.competition.count().catch(() => 0),
    prisma.venue.count().catch(() => 0),
    prisma.scheduleItem.count().catch(() => 0),
    prisma.accommodation.count().catch(() => 0),
    prisma.documentItem.count().catch(() => 0),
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
    { href: "/admin/accommodation", label: "ที่พัก", count: accCount, icon: BedDouble },
    { href: "/admin/documents", label: "เอกสาร/สูจิบัตร", count: docCount, icon: BookOpen },
    { href: "/admin/messages", label: "ข้อความยังไม่อ่าน", count: unreadMessages, icon: Mail },
    { href: "/admin/import", label: "นำเข้า/ส่งออก Excel", count: "XLSX", icon: FileSpreadsheet },
  ];

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-8">
        <div>
          <h1 className="font-head font-bold text-2xl text-[#450a0a]">
            ภาพรวมระบบจัดการเว็บไซต์
          </h1>
          <p className="text-sm text-[#677089]">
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
                className="rounded-2xl bg-white border border-[#e6e3d9] p-5 shadow-sm hover:border-[#991b1b] transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="text-xs text-[#677089]">{c.label}</div>
                  <div className="font-head font-bold text-2xl text-[#450a0a] mt-1">
                    {c.count}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#fee2e2] text-[#991b1b] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-[#e6e3d9] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-head font-semibold text-lg text-[#450a0a]">
              ข้อความติดต่อล่าสุด
            </h2>
            <Link
              href="/admin/messages"
              className="text-xs font-semibold text-[#991b1b] hover:text-[#c98d16]"
            >
              ดูทั้งหมด →
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-[#677089]">ยังไม่มีข้อความติดต่อ</p>
          ) : (
            <div className="divide-y divide-[#e6e3d9]">
              {recentMessages.map((m) => (
                <div
                  key={m.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <div className="font-semibold text-[#450a0a]">
                      {m.subject}{" "}
                      {!m.isRead && (
                        <span className="ml-1 rounded-full bg-[#e3a72f] text-[#450a0a] px-2 py-0.5 text-[10px] font-bold">
                          ใหม่
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#677089]">
                      จาก {m.senderName} ({m.senderEmail})
                    </div>
                  </div>
                  <div className="text-xs text-[#677089]">
                    {formatThaiDate(m.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
