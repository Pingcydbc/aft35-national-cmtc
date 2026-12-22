import Link from "next/link";
import {
  ArrowRight,
  Award,
  BedDouble,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  MapPin,
  Newspaper,
  Sparkles,
  Trophy,
  Wrench,
} from "lucide-react";
import { CountUp } from "@/components/CountUp";
import { LightboxGallery } from "@/components/LightboxGallery";
import { Reveal } from "@/components/Reveal";
import { getHomeDataCached } from "@/lib/public-data";
import { getSiteSettingsSafe } from "@/lib/settings";
import { isOpenInNewTab } from "@/lib/files";
import { formatThaiDate, NEWS_CATEGORY_LABELS } from "@/lib/labels";

export const revalidate = 60;

export default async function HomePage() {
  const s = await getSiteSettingsSafe();
  const data = await getHomeDataCached();

  const featuredNews =
    data.news.find((n) => n.isFeatured) ?? data.news[0] ?? null;
  const sideNews = data.news.filter((n) => n.id !== featuredNews?.id).slice(0, 4);

  const proCount = data.competitions.filter(
    (c) => c.type === "PROFESSIONAL"
  ).length;
  const basicCount = data.competitions.filter(
    (c) => c.type === "BASIC"
  ).length;
  const shortCount = data.competitions.filter(
    (c) => c.type === "SHORT_COURSE"
  ).length;

  // Group accommodations by area
  const areaMap = new Map<string, { count: number; minPrice: number }>();
  for (const acc of data.accommodations) {
    const existing = areaMap.get(acc.area);
    if (!existing) {
      areaMap.set(acc.area, { count: 1, minPrice: acc.minPrice });
    } else {
      existing.count += 1;
      existing.minPrice = Math.min(existing.minPrice, acc.minPrice);
    }
  }
  const areas = Array.from(areaMap.entries()).map(([area, info]) => ({
    area,
    ...info,
  }));

  const primaryDoc = data.documents[0] ?? null;
  const extraDocs = data.documents.slice(1, 4);

  return (
    <>
      {/* Section 1: Hero */}
      <section className="weave hero-wash text-white pt-12 pb-28 md:pt-16 md:pb-32">
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Left */}
            <div className="lg:col-span-7 space-y-5">
              <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-[#67e8f9]/45 px-4 py-1 text-xs sm:text-sm font-medium text-[#e0f2fe] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <Sparkles className="w-4 h-4 text-[#22d3ee]" />
                {s.hostName}
              </span>

              <h1 className="animate-fade-up-1 font-head font-semibold text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-white via-[#eef8ff] to-[#a5f3fc] bg-clip-text text-transparent leading-tight drop-shadow-sm">
                {s.heroTitle}
              </h1>

              <p className="animate-fade-up-2 text-white/90 text-base sm:text-lg max-w-2xl">
                {s.heroSubtitle}
              </p>

              <p className="animate-fade-up-2 text-[#a5f3fc] italic text-sm sm:text-base border-l-2 border-[#22d3ee] pl-3">
                {s.motto}
              </p>

              {/* 3 Metadata Tiles */}
              <div className="animate-fade-up-3 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[0_8px_20px_-10px_rgba(2,12,43,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[#bae6fd]">วันที่จัดงาน</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[#0ea5e9]/30 border border-[#67e8f9]/40 flex items-center justify-center shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-[#67e8f9]" />
                    </span>
                    {s.dateRangeText}
                  </div>
                </div>
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[0_8px_20px_-10px_rgba(2,12,43,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[#bae6fd]">สนามหลัก</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[#0ea5e9]/30 border border-[#67e8f9]/40 flex items-center justify-center shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-[#67e8f9]" />
                    </span>
                    {s.mainVenue}
                  </div>
                </div>
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[0_8px_20px_-10px_rgba(2,12,43,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[#bae6fd]">พิธีเปิด</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[#0ea5e9]/30 border border-[#67e8f9]/40 flex items-center justify-center shrink-0">
                      <Award className="w-3.5 h-3.5 text-[#67e8f9]" />
                    </span>
                    {s.openingVenue}
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div className="animate-fade-up-3 inline-flex items-center gap-2.5 rounded-xl bg-[#0ea5e9]/20 backdrop-blur-sm border border-[#38bdf8]/50 px-4 py-2 text-sm text-[#e0f2fe]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22d3ee] animate-pulse shadow-[0_0_8px_#22d3ee]" />
                <span>{s.statusBadge}</span>
              </div>

              {/* Primary CTAs */}
              <div className="animate-fade-up-4 flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/competitions"
                  className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#38bdf8] via-[#67e8f9] to-[#a5f3fc] hover:from-[#7dd3fc] hover:to-[#e0f2fe] text-[#041234] font-semibold px-5 py-2.5 text-sm sm:text-base shadow-[0_10px_25px_-6px_rgba(34,211,238,0.55)] hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                >
                  <Trophy className="w-4 h-4" />
                  รายการแข่งขัน
                </Link>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-medium px-5 py-2.5 text-sm sm:text-base hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  กำหนดการ
                </Link>
                <Link
                  href="/venues"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-medium px-5 py-2.5 text-sm sm:text-base hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                >
                  <MapPin className="w-4 h-4" />
                  สนามแข่งขัน
                </Link>
              </div>
            </div>

            {/* Hero Right: Orbital Emblem (Desktop) */}
            <div className="hidden lg:flex lg:col-span-5 justify-center items-center relative animate-scale-in">
              <div className="relative w-[330px] h-[330px] flex items-center justify-center">
                <div className="orbit-spin-reverse absolute inset-0 rounded-full border border-dashed border-white/25" />
                <div className="orbit-spin absolute inset-4 rounded-full border border-dashed border-[#67e8f9]/65" />
                <div className="animate-pulse-glow absolute inset-8 rounded-full bg-[#22d3ee]/28 blur-2xl" />

                <img
                  src={s.heroLogoUrl || "/images/event-logo.svg"}
                  alt={s.brandTitle}
                  className="animate-float-slow relative z-10 w-52 h-52 rounded-full object-cover shadow-[0_20px_50px_rgba(4,18,52,0.7)] border-4 border-[#67e8f9]/80"
                />

                {/* Floating Stat Badges */}
                <div className="animate-float-delay-1 absolute -top-2 right-4 z-20 rounded-full bg-gradient-to-r from-white to-[#e0f2fe] text-[#05163f] px-3.5 py-1.5 text-xs font-bold shadow-[0_10px_25px_-6px_rgba(34,211,238,0.45)] ring-1 ring-[#7dd3fc]">
                  {data.competitions.length || 75} รายการแข่งขัน
                </div>
                <div className="animate-float-delay-2 absolute bottom-8 -left-4 z-20 rounded-full bg-gradient-to-r from-white to-[#e0f2fe] text-[#05163f] px-3.5 py-1.5 text-xs font-bold shadow-[0_10px_25px_-6px_rgba(34,211,238,0.45)] ring-1 ring-[#7dd3fc]">
                  {data.venues.length || 9} สนามแข่งขัน
                </div>
                <div className="animate-float-delay-3 absolute bottom-2 right-6 z-20 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#38bdf8] to-[#7dd3fc] text-[#041234] px-3.5 py-1.5 text-xs font-bold shadow-[0_10px_25px_-6px_rgba(34,211,238,0.65)]">
                  5 วันจัดงาน
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Quick Links Overlapping Bar */}
      <section className="relative z-20 -mt-16 max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            {
              href: "/documents",
              title: "สูจิบัตร/เอกสาร",
              sub: "ดาวน์โหลดคู่มือ",
              icon: BookOpen,
              highlight: true,
              topAccent: "",
              iconBg: "",
            },
            {
              href: "/schedule",
              title: "กำหนดการ",
              sub: "ตารางเวลาทุกวัน",
              icon: Calendar,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[#0ea5e9]",
              iconBg: "bg-gradient-to-br from-[#0ea5e9] to-[#0284c7] text-white shadow-md shadow-sky-500/25",
            },
            {
              href: "/competitions",
              title: "รายการแข่งขัน",
              sub: "ค้นหาและกรองทักษะ",
              icon: Trophy,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[#2563eb]",
              iconBg: "bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white shadow-md shadow-blue-500/25",
            },
            {
              href: "/venues",
              title: "สนามแข่งขัน",
              sub: `พิกัด ${data.venues.length || 9} สนาม`,
              icon: MapPin,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[#06b6d4]",
              iconBg: "bg-gradient-to-br from-[#22d3ee] to-[#0891b2] text-white shadow-md shadow-cyan-500/25",
            },
            {
              href: "/accommodation",
              title: "ที่พัก",
              sub: "โรงแรมใน จ.เชียงใหม่",
              icon: BedDouble,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[#4f46e5]",
              iconBg: "bg-gradient-to-br from-[#6366f1] to-[#2563eb] text-white shadow-md shadow-indigo-500/25",
            },
            {
              href: "/news?category=RESULT",
              title: "ผลการแข่งขัน",
              sub: "ประกาศและข่าวสาร",
              icon: ClipboardList,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[#0284c7]",
              iconBg: "bg-gradient-to-br from-[#0284c7] to-[#0f3896] text-white shadow-md shadow-sky-800/25",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${idx * 60}ms` }}
                className={`animate-fade-up card-lift group rounded-2xl p-4 shadow-[0_14px_34px_-16px_rgba(5,22,63,0.28)] border flex flex-col items-center text-center ${item.highlight
                  ? "btn-shine bg-gradient-to-br from-[#031238] via-[#154cc2] to-[#06b6d4] border-[#38bdf8]/60 text-white shadow-[0_18px_38px_-12px_rgba(6,182,212,0.55)]"
                  : `bg-white border-[#dbeafe] ${item.topAccent} text-[#05163f] hover:border-[#38bdf8] hover:bg-gradient-to-b hover:from-white hover:to-[#eff8ff]`
                  }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${item.highlight
                    ? "bg-white/15 backdrop-blur-sm text-[#a5f3fc] ring-1 ring-white/30"
                    : item.iconBg
                    }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-head font-semibold text-sm">
                  {item.title}
                </div>
                <div
                  className={`text-xs mt-0.5 ${item.highlight ? "text-[#cffafe]" : "text-[#556987]"
                    }`}
                >
                  {item.sub}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 3: Souvenir Promo Split Card */}
      <section className="max-w-7xl mx-auto px-4 pt-12">
        <Reveal>
          <div className="card-lift rounded-[22px] bg-white border border-[#bae6fd] shadow-[0_14px_34px_-16px_rgba(14,165,233,0.24)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-3 weave bg-[radial-gradient(circle_at_30%_25%,#0ea5e9_0%,#103582_50%,#041234_100%)] flex items-center justify-center p-4">
            <img
              src="/images/promo-skillwear.svg"
              alt={s.promoTitle}
              className="relative z-10 w-full max-w-[220px] rounded-xl shadow-2xl"
            />
          </div>
          <div className="md:col-span-8 lg:col-span-9 p-6 sm:p-8 flex flex-col justify-center bg-gradient-to-br from-white via-[#f8fbff] to-[#e0f2fe]/65">
            <span className="eyebrow">{s.promoEyebrow}</span>
            <h2 className="font-head font-semibold text-xl sm:text-2xl text-[#05163f] mt-1.5">
              {s.promoTitle}
            </h2>
            <ul className="mt-4 space-y-2">
              {s.promoChecklist.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-[#1f2433]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#0ea5e9] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={s.promoOrderUrl}
                className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0f3896] via-[#1d4ed8] to-[#0284c7] hover:from-[#071e52] hover:to-[#0369a1] text-white font-semibold px-5 py-2.5 text-sm shadow-md shadow-sky-900/15 transition-all"
              >
                ดูรายละเอียดและตารางไซส์
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-[10px] border-[1.5px] border-[#1d4ed8] text-[#1d4ed8] hover:bg-[#e0f2fe] font-semibold px-5 py-2.5 text-sm transition-colors"
              >
                สอบถามฝ่ายของที่ระลึก
              </Link>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Section 4: News & Announcements */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="eyebrow">อัปเดตล่าสุด</span>
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[#05163f] mt-1">
              ข่าวประชาสัมพันธ์
            </h2>
          </div>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] hover:text-[#0284c7]"
          >
            ดูข่าวทั้งหมด
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {!data.dbOnline ? (
          <div className="rounded-2xl border border-dashed border-[#38bdf8] bg-[#eff8ff] p-6 text-sm text-[#05163f]">
            ยังไม่ได้เชื่อมต่อฐานข้อมูล PostgreSQL — รัน{" "}
            <code className="font-mono bg-white px-2 py-0.5 rounded">
              docker compose up -d && npm run db:push && npm run db:seed
            </code>{" "}
            เพื่อแสดงข้อมูลข่าวสารและรายการแข่งขันจากฐานข้อมูลจริง
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Featured Dark Card */}
            {featuredNews && (
              <article className="lg:col-span-7 weave hero-wash rounded-2xl p-6 sm:p-8 text-white flex flex-col justify-between min-h-[360px] shadow-[0_20px_44px_-18px_rgba(5,22,63,0.45)] ring-1 ring-[#7dd3fc]/25">
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-gradient-to-r from-[#38bdf8] to-[#67e8f9] text-[#041234] px-3 py-0.5 text-xs font-bold shadow-sm">
                      ข่าวเด่น
                    </span>
                    <span className="rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-0.5 text-xs font-medium">
                      {NEWS_CATEGORY_LABELS[featuredNews.category]}
                    </span>
                  </div>
                  <h3 className="font-head font-semibold text-2xl sm:text-3xl leading-snug">
                    <Link
                      href={`/news/${featuredNews.id}`}
                      className="hover:text-[#a5f3fc] transition-colors"
                    >
                      {featuredNews.title}
                    </Link>
                  </h3>
                  <p className="text-white/85 text-sm sm:text-base line-clamp-3">
                    {featuredNews.excerpt}
                  </p>
                </div>

                <div className="relative z-10 pt-6 flex items-center justify-between text-xs sm:text-sm text-[#bae6fd] border-t border-white/15 mt-6">
                  <span>{formatThaiDate(featuredNews.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-[#22d3ee]" />
                    {featuredNews.views} ครั้ง
                  </span>
                </div>
              </article>
            )}

            {/* 4 Side News Rows */}
            <div className="lg:col-span-5 space-y-3.5">
              {sideNews.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.id}`}
                  className="group flex gap-3.5 rounded-2xl bg-white border border-[#dbeafe] p-3 hover:border-[#38bdf8] hover:bg-gradient-to-r hover:from-white hover:to-[#f0f9ff] hover:shadow-[0_12px_26px_-14px_rgba(14,165,233,0.3)] transition-all"
                >
                  <img
                    src={item.coverImage || "/images/news-1.svg"}
                    alt={item.title}
                    className="w-28 h-20 rounded-xl object-cover shrink-0 bg-[#e0f2fe]"
                  />
                  <div className="min-w-0 flex flex-col justify-between">
                    <div>
                      <span className="inline-block rounded-full bg-gradient-to-r from-[#e0f2fe] to-[#dbeafe] text-[#0f3896] px-2.5 py-0.5 text-[11px] font-semibold">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      <h4 className="font-head font-semibold text-sm text-[#05163f] mt-1 line-clamp-2 group-hover:text-[#1d4ed8]">
                        {item.title}
                      </h4>
                    </div>
                    <div className="text-xs text-[#556987]">
                      {formatThaiDate(item.publishedAt)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Section 5: Important Documents & Highlight Schedule */}
      <section className="surface-sky border-y border-[#bae6fd] py-14">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Documents Card */}
          <div className="lg:col-span-7 weave hero-wash rounded-[22px] p-6 sm:p-8 text-white flex flex-col justify-between shadow-[0_20px_44px_-18px_rgba(5,22,63,0.45)] ring-1 ring-[#7dd3fc]/25">
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 flex justify-center">
                <img
                  src="/images/hotels-cover.svg"
                  alt="เอกสารสำคัญ"
                  className="w-40 rounded-xl shadow-2xl -rotate-3 border-2 border-[#67e8f9]/55"
                />
              </div>
              <div className="sm:col-span-8 space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a5f3fc]">
                  <FileText className="w-4 h-4 text-[#22d3ee]" />
                  เอกสารสำคัญและสูจิบัตร
                </span>
                <h2 className="font-head font-semibold text-2xl text-white">
                  {primaryDoc?.title || "คู่มือการแข่งขันและทำเนียบที่พัก"}
                </h2>
                <p className="text-sm text-white/85">
                  {primaryDoc?.description ||
                    "รวมกำหนดการ แผนผังสนามแข่งขัน และรายชื่อที่พักจังหวัดเชียงใหม่"}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {primaryDoc ? (
                    <a
                      href={`/api/documents/${primaryDoc.id}/download`}
                      className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#38bdf8] to-[#67e8f9] hover:from-[#7dd3fc] hover:to-[#a5f3fc] text-[#041234] font-semibold px-4 py-2 text-sm shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      ดาวน์โหลด ({primaryDoc.fileType} · {primaryDoc.fileSize})
                    </a>
                  ) : (
                    <Link
                      href="/documents"
                      className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#38bdf8] to-[#67e8f9] hover:from-[#7dd3fc] hover:to-[#a5f3fc] text-[#041234] font-semibold px-4 py-2 text-sm shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      เปิดศูนย์ดาวน์โหลด
                    </Link>
                  )}
                  {primaryDoc && (
                    isOpenInNewTab(primaryDoc.fileUrl) ? (
                      <a
                        href={primaryDoc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-[10px] border border-white/35 hover:bg-white/10 text-white font-medium px-4 py-2 text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        เปิดดูไฟล์
                      </a>
                    ) : (
                      <Link
                        href={primaryDoc.fileUrl}
                        className="inline-flex items-center gap-2 rounded-[10px] border border-white/35 hover:bg-white/10 text-white font-medium px-4 py-2 text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        เปิดดู
                      </Link>
                    )
                  )}
                  <Link
                    href="/documents"
                    className="inline-flex items-center gap-2 rounded-[10px] border border-white/35 hover:bg-white/10 text-white font-medium px-4 py-2 text-sm"
                  >
                    เอกสารทั้งหมด
                  </Link>
                </div>
              </div>
            </div>

            {extraDocs.length > 0 && (
              <div className="relative z-10 mt-6 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {extraDocs.map((doc) => (
                  <Link
                    key={doc.id}
                    href="/documents"
                    className="rounded-xl bg-white/10 hover:bg-white/18 backdrop-blur-sm border border-white/15 p-3 text-xs transition-colors"
                  >
                    <span className="inline-block rounded bg-[#67e8f9] text-[#041234] font-bold px-1.5 py-0.5 text-[10px]">
                      {doc.fileType}
                    </span>
                    <div className="mt-1.5 font-medium text-white line-clamp-2">
                      {doc.title}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Highlight Schedule */}
          <div className="lg:col-span-5 rounded-[22px] bg-white/95 backdrop-blur-sm border border-[#bae6fd] p-6 flex flex-col justify-between shadow-[0_12px_30px_-14px_rgba(14,165,233,0.18)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-head font-semibold text-xl text-[#05163f]">
                  กิจกรรมไฮไลต์
                </h2>
                <Link
                  href="/schedule"
                  className="text-sm font-semibold text-[#1d4ed8] hover:text-[#0284c7] inline-flex items-center gap-1"
                >
                  ทั้งหมด <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-3">
                {data.highlights.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 items-start rounded-xl border border-[#dbeafe] p-3.5 bg-gradient-to-r from-[#f5faff] to-[#eff8ff]"
                  >
                    <div className="shrink-0 w-16 rounded-lg bg-gradient-to-b from-[#05163f] to-[#154cc2] text-white text-center py-2 px-1 shadow-sm">
                      <div className="text-[11px] text-[#a5f3fc] font-semibold">
                        {item.dayLabel.split("·")[0]}
                      </div>
                      <div className="text-xs font-bold mt-0.5">
                        {item.dayLabel.split("·")[1] || item.dateText}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-head font-semibold text-sm text-[#05163f]">
                        {item.title}
                      </h3>
                      <div className="text-xs text-[#556987] mt-1">
                        {item.timeRange} · {item.venueName}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/schedule"
              className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-[10px] border-[1.5px] border-[#1d4ed8] text-[#1d4ed8] hover:bg-[#e0f2fe] font-semibold py-2.5 text-sm transition-colors"
            >
              <Calendar className="w-4 h-4" />
              ดูกำหนดการตลอดทั้ง 5 วัน
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Competition Categories, Stat Band & Venue Chips */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="eyebrow">การแข่งขันทักษะ</span>
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[#05163f] mt-1">
              ประเภทการแข่งขันทักษะ
            </h2>
          </div>
          <Link
            href="/competitions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] hover:text-[#0284c7]"
          >
            ดูรายการทั้งหมด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Reveal delay={0}>
            <Link
              href="/competitions?type=PROFESSIONAL"
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#041234] via-[#153e90] to-[#2563eb] text-white p-6 shadow-[0_14px_30px_-14px_rgba(21,62,144,0.55)] ring-1 ring-[#60a5fa]/30"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#38bdf8]/20 blur-xl pointer-events-none" />
              <Wrench className="absolute -right-4 -bottom-4 w-28 h-28 text-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={proCount || 6} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะวิชาชีพ
              </div>
              <p className="text-xs text-[#dbeafe] mt-1">
                กลุ่มอุตสาหกรรม บริหารธุรกิจ ไอที คหกรรม
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#a5f3fc] group-hover:gap-2 transition-all">
                ดูรายการ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <Link
              href="/competitions?type=BASIC"
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c4a6e] via-[#0284c7] to-[#06b6d4] text-white p-6 shadow-[0_14px_30px_-14px_rgba(6,182,212,0.5)] ring-1 ring-[#67e8f9]/35"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/20 blur-xl pointer-events-none" />
              <Layers className="absolute -right-4 -bottom-4 w-28 h-28 text-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={basicCount || 3} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะพื้นฐาน
              </div>
              <p className="text-xs text-[#e0f2fe] mt-1">
                สุนทรพจน์ ภาษาอังกฤษ ดนตรีและการขับร้อง
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white group-hover:gap-2 transition-all">
                ดูรายการ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={200}>
            <Link
              href="/competitions?type=SHORT_COURSE"
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1e1b4b] via-[#1d4ed8] to-[#38bdf8] text-white p-6 shadow-[0_14px_30px_-14px_rgba(37,99,235,0.5)] ring-1 ring-[#7dd3fc]/35"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#22d3ee]/25 blur-xl pointer-events-none" />
              <Sparkles className="absolute -right-4 -bottom-4 w-28 h-28 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={shortCount || 2} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะระยะสั้น
              </div>
              <p className="text-xs text-[#e0f2fe] mt-1">
                วิชาชีพระยะสั้น หัตถกรรมและบริการสร้างสรรค์
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#cffafe] group-hover:gap-2 transition-all">
                ดูรายการ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </Reveal>
        </div>

        {/* Stat Band */}
        <Reveal delay={120}>
          <div className="mt-6 relative overflow-hidden grid grid-cols-2 md:grid-cols-4 rounded-2xl bg-white border border-[#bae6fd] divide-y md:divide-y-0 md:divide-x divide-[#dbeafe] shadow-[0_12px_28px_-14px_rgba(14,165,233,0.22)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#05163f] via-[#1d4ed8] to-[#06b6d4] absolute top-0 left-0 right-0" />
            {[
              { num: data.competitions.length || 75, label: "รายการแข่งขันในระบบ" },
              { num: data.venues.length || 9, label: "สนามแข่งขันหลัก" },
              { num: 5, label: "วันจัดงาน" },
              { num: data.accommodations.length || 8, label: "ที่พักแนะนำในระบบ" },
            ].map((stat, idx) => (
              <div key={idx} className="p-5 text-center hover:bg-[#f0f9ff]/70 transition-colors">
                <div className="font-head font-bold text-2xl sm:text-3xl bg-gradient-to-r from-[#05163f] via-[#1d4ed8] to-[#06b6d4] bg-clip-text text-transparent">
                  <CountUp target={stat.num} />
                </div>
                <div className="text-xs sm:text-sm text-[#556987] mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Venue Chips */}
        <Reveal delay={180}>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {data.venues.map((v) => (
              <Link
                key={v.id}
                href={`/competitions?venue=${v.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dbeafe] hover:border-[#38bdf8] hover:bg-[#eff8ff] hover:-translate-y-0.5 px-4 py-2 text-sm text-[#05163f] shadow-sm transition-all"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0ea5e9]" />
                <span>{v.name}</span>
                <span className="rounded-full bg-gradient-to-r from-[#e0f2fe] to-[#bae6fd] text-[#0f3896] px-2 py-0.5 text-xs font-bold">
                  {v._count.competitions}
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Section 7: Accommodation by Area */}
      <section className="surface-sky border-y border-[#bae6fd] py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="eyebrow">ที่พักจังหวัดเชียงใหม่</span>
              <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[#05163f] mt-1">
                ที่พักแยกตามโซนพื้นที่
              </h2>
            </div>
            <Link
              href="/accommodation"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] hover:text-[#0284c7]"
            >
              ดูรายชื่อที่พักทั้งหมด <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {areas.map((a, idx) => (
              <Reveal key={a.area} delay={idx * 60}>
                <Link
                  href={`/accommodation?area=${encodeURIComponent(a.area)}`}
                  className="card-lift block rounded-2xl bg-white border border-[#bae6fd] border-t-[3px] border-t-[#0ea5e9] hover:border-[#0284c7] p-4 shadow-[0_12px_26px_-14px_rgba(14,165,233,0.24)]"
                >
                  <div className="flex items-center gap-2 text-[#05163f] font-head font-semibold">
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <MapPin className="w-3.5 h-3.5" />
                    </span>
                    <span>{a.area}</span>
                  </div>
                  <div className="mt-2.5 text-sm text-[#0f172a]">
                    <strong>{a.count}</strong> แห่ง
                  </div>
                  <div className="text-xs text-[#556987]">
                    เริ่มต้น {a.minPrice.toLocaleString("th-TH")} บาท
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Activity Gallery */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="eyebrow">ประมวลภาพ</span>
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[#05163f] mt-1">
              ภาพกิจกรรม
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] hover:text-[#0284c7]"
          >
            ดูอัลบั้มทั้งหมด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <Reveal>
          <LightboxGallery photos={data.photos} featuredFirst />
        </Reveal>
      </section>
    </>
  );
}
