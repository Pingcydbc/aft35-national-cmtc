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
import { HeroBackdrop } from "@/components/HeroBackdrop";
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
      <section className="hero-scene text-white pt-10 pb-28 md:pt-14 md:pb-32">
        <HeroBackdrop
          variant="full"
          logoUrl={s.heroLogoUrl || "/images/aft35-logo.png"}
          competitionsCount={data.competitions.length || 75}
          venuesCount={data.venues.length || 9}
          daysCount={5}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Hero Left Editorial Stack (keeps Right half open so portal + logo shine together) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Mobile Emblem (Desktop renders the emblem locked directly inside the background portal ring) */}
              <div className="flex justify-center lg:hidden pb-1">
                <div className="relative w-32 h-32 flex items-center justify-center animate-scale-in">
                  <div className="logo-sunburst" />
                  <div className="logo-corona-ring" />
                  <img
                    src={s.heroLogoUrl || "/images/aft35-logo.png"}
                    alt={s.brandTitle}
                    className="animate-float-slow relative z-10 w-24 h-24 rounded-full object-contain drop-shadow-[0_0_16px_var(--accent-glow)]"
                  />
                </div>
              </div>

              <div className="flex justify-center lg:justify-start">
                <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-[var(--accent-300)]/45 px-4 py-1 text-xs sm:text-sm font-medium text-[var(--accent-100)] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <Sparkles className="w-4 h-4 text-[var(--accent-300)]" />
                  {s.hostName}
                </span>
              </div>

              <h1 className="animate-fade-up-1 font-head font-semibold text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-white via-[var(--accent-100)] to-[var(--accent-200)] bg-clip-text text-transparent leading-tight drop-shadow-sm text-center lg:text-left">
                {s.heroTitle}
              </h1>

              <p className="animate-fade-up-2 text-white/90 text-base sm:text-lg max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
                {s.heroSubtitle}
              </p>

              {/* Motto */}
              <p className="animate-fade-up-2 text-[var(--accent-200)] italic text-sm sm:text-base border-l-0 lg:border-l-2 border-[var(--accent-400)] lg:pl-3 text-center lg:text-left">
                {s.motto}
              </p>

              {/* 3 Metadata Tiles */}
              <div className="animate-fade-up-3 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[var(--accent-200)]">วันที่จัดงาน</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[var(--accent-500)]/30 border border-[var(--accent-300)]/45 flex items-center justify-center shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-[var(--accent-200)]" />
                    </span>
                    {s.dateRangeText}
                  </div>
                </div>
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[var(--accent-200)]">สนามหลัก</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[var(--accent-500)]/30 border border-[var(--accent-300)]/45 flex items-center justify-center shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-[var(--accent-200)]" />
                    </span>
                    {s.mainVenue}
                  </div>
                </div>
                <div className="rounded-xl bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors">
                  <div className="text-[11px] text-[var(--accent-200)]">พิธีเปิด</div>
                  <div className="font-head font-semibold text-sm text-white flex items-center gap-2 mt-1">
                    <span className="w-6 h-6 rounded-lg bg-[var(--accent-500)]/30 border border-[var(--accent-300)]/45 flex items-center justify-center shrink-0">
                      <Award className="w-3.5 h-3.5 text-[var(--accent-200)]" />
                    </span>
                    {s.openingVenue}
                  </div>
                </div>
              </div>

              {/* Status Banner & Mobile Stat Pills (Desktop shows the 3 badges orbiting the Portal Emblem) */}
              <div className="animate-fade-up-3 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <div className="inline-flex items-center gap-2.5 rounded-xl bg-[var(--accent-500)]/20 backdrop-blur-sm border border-[var(--accent-300)]/45 px-4 py-2 text-sm text-[var(--accent-100)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-300)] animate-pulse" />
                  <span>{s.statusBadge}</span>
                </div>
                <div className="flex lg:hidden flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-white px-3 py-1 text-xs font-semibold">
                    {data.competitions.length || 75} รายการแข่งขัน
                  </span>
                  <span className="rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-white px-3 py-1 text-xs font-semibold">
                    {data.venues.length || 9} สนามแข่งขัน
                  </span>
                  <span className="rounded-full bg-[var(--accent-400)]/25 backdrop-blur-md border border-[var(--accent-300)]/55 text-[var(--accent-100)] px-3 py-1 text-xs font-semibold">
                    5 วันจัดงาน
                  </span>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="animate-fade-up-4 flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/competitions"
                  className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--accent-400)] via-[var(--accent-300)] to-[var(--accent-200)] hover:opacity-95 text-[var(--brand-950)] font-semibold px-5 py-2.5 text-sm sm:text-base shadow-lg hover:-translate-y-0.5 active:scale-[0.98] transition-all"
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

            {/* Right column intentionally open so Doi Suthep, Tha Phae Gate, and the Portal-Locked Emblem shine */}
            <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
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
              topAccent: "border-t-[3px] border-t-[var(--q1-top)]",
              iconBg: "bg-gradient-to-br from-[var(--q1-from)] to-[var(--q1-to)] text-white shadow-md",
            },
            {
              href: "/competitions",
              title: "รายการแข่งขัน",
              sub: "ค้นหาและกรองทักษะ",
              icon: Trophy,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[var(--q2-top)]",
              iconBg: "bg-gradient-to-br from-[var(--q2-from)] to-[var(--q2-to)] text-white shadow-md",
            },
            {
              href: "/venues",
              title: "สนามแข่งขัน",
              sub: `พิกัด ${data.venues.length || 9} สนาม`,
              icon: MapPin,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[var(--q3-top)]",
              iconBg: "bg-gradient-to-br from-[var(--q3-from)] to-[var(--q3-to)] text-white shadow-md",
            },
            {
              href: "/accommodation",
              title: "ที่พัก",
              sub: "โรงแรมใน จ.เชียงใหม่",
              icon: BedDouble,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[var(--q4-top)]",
              iconBg: "bg-gradient-to-br from-[var(--q4-from)] to-[var(--q4-to)] text-white shadow-md",
            },
            {
              href: "/news?category=RESULT",
              title: "ผลการแข่งขัน",
              sub: "ประกาศและข่าวสาร",
              icon: ClipboardList,
              highlight: false,
              topAccent: "border-t-[3px] border-t-[var(--q5-top)]",
              iconBg: "bg-gradient-to-br from-[var(--q5-from)] to-[var(--q5-to)] text-white shadow-md",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${idx * 60}ms` }}
                className={`animate-fade-up card-lift group rounded-2xl p-4 shadow-[var(--shadow)] border flex flex-col items-center text-center ${item.highlight
                  ? "btn-shine bg-gradient-to-br from-[var(--brand-950)] via-[var(--brand-700)] to-[var(--accent-500)] border-[var(--accent-400)]/60 text-white"
                  : `bg-white border-[var(--border-subtle)] ${item.topAccent} text-[var(--brand-900)] hover:border-[var(--accent-400)] hover:bg-gradient-to-b hover:from-white hover:to-[var(--bg-tint-50)]`
                  }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${item.highlight
                    ? "bg-white/15 backdrop-blur-sm text-[var(--accent-200)] ring-1 ring-white/30"
                    : item.iconBg
                    }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-head font-semibold text-sm">
                  {item.title}
                </div>
                <div
                  className={`text-xs mt-0.5 ${item.highlight ? "text-[var(--accent-100)]" : "text-[var(--muted)]"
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
          <div className="card-lift rounded-[22px] bg-white border border-[var(--border-accent)] shadow-[var(--shadow)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-5 weave promo-panel flex flex-col items-center justify-center p-4 sm:p-6">
            <a
              href="https://shop.cmtc.ac.th/product_detail.php?id=1"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 group block w-full overflow-hidden rounded-2xl border border-white/25 bg-white shadow-2xl"
              title="ดูสินค้า เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 ที่ CMTC Shop"
            >
              <img
                src="/images/shop-polo-advisor.jpg"
                alt="เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35"
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </a>
            <a
              href="https://shop.cmtc.ac.th/product_detail.php?id=1"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 mt-3 w-full rounded-xl bg-white/95 hover:bg-white backdrop-blur-sm px-3.5 py-2.5 shadow-md flex items-center justify-between gap-3 border border-white/60 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[var(--muted)]">
                  สินค้าแนะนำ · POLO-CMTC-87
                </div>
                <div className="font-head font-semibold text-sm text-[var(--brand-900)] truncate">
                  เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[10px] text-[var(--muted)]">ราคา</div>
                <div className="font-head font-bold text-base text-[var(--brand-600)]">
                  ฿280 - ฿300
                </div>
              </div>
            </a>
          </div>
          <div className="md:col-span-7 lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center bg-gradient-to-br from-white via-[var(--bg-paper)] to-[var(--bg-tint-100)]/65">
            <span className="eyebrow">{s.promoEyebrow}</span>
            <h2 className="font-head font-semibold text-xl sm:text-2xl text-[var(--brand-900)] mt-1.5">
              {s.promoTitle}
            </h2>
            <ul className="mt-4 space-y-2">
              {s.promoChecklist.map((line, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-[var(--ink)]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[var(--accent-500)] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              {/^https?:\/\//i.test(s.promoOrderUrl) ? (
                <a
                  href={s.promoOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--brand-800)] via-[var(--brand-600)] to-[var(--brand-500)] hover:opacity-95 text-white font-semibold px-5 py-2.5 text-sm shadow-md transition-all"
                >
                  สั่งซื้อและดูสินค้าที่ CMTC Shop
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={s.promoOrderUrl}
                  className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--brand-800)] via-[var(--brand-600)] to-[var(--brand-500)] hover:opacity-95 text-white font-semibold px-5 py-2.5 text-sm shadow-md transition-all"
                >
                  ดูรายละเอียดและสั่งซื้อ
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                href="/info/souvenir-shirt"
                className="inline-flex items-center gap-2 rounded-[10px] border-[1.5px] border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold px-5 py-2.5 text-sm transition-colors"
              >
                ข้อมูลเพิ่มเติม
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
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[var(--brand-900)] mt-1">
              ข่าวประชาสัมพันธ์
            </h2>
          </div>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
          >
            ดูข่าวทั้งหมด
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {!data.dbOnline ? (
          <div className="rounded-2xl border border-dashed border-[var(--accent-400)] bg-[var(--bg-tint-50)] p-6 text-sm text-[var(--brand-900)]">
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
              <article className="lg:col-span-7 weave hero-wash rounded-2xl p-6 sm:p-8 text-white flex flex-col justify-between min-h-[360px] shadow-[var(--shadow)] ring-1 ring-[var(--accent-300)]/25">
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] text-[var(--brand-950)] px-3 py-0.5 text-xs font-bold shadow-sm">
                      ข่าวเด่น
                    </span>
                    <span className="rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-0.5 text-xs font-medium">
                      {NEWS_CATEGORY_LABELS[featuredNews.category]}
                    </span>
                  </div>
                  <h3 className="font-head font-semibold text-2xl sm:text-3xl leading-snug">
                    <Link
                      href={`/news/${featuredNews.id}`}
                      className="hover:text-[var(--accent-200)] transition-colors"
                    >
                      {featuredNews.title}
                    </Link>
                  </h3>
                  <p className="text-white/85 text-sm sm:text-base line-clamp-3">
                    {featuredNews.excerpt}
                  </p>
                </div>

                <div className="relative z-10 pt-6 flex items-center justify-between text-xs sm:text-sm text-[var(--accent-200)] border-t border-white/15 mt-6">
                  <span>{formatThaiDate(featuredNews.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-[var(--accent-300)]" />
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
                  className="group flex gap-3.5 rounded-2xl bg-white border border-[var(--border-subtle)] p-3 hover:border-[var(--accent-400)] hover:bg-gradient-to-r hover:from-white hover:to-[var(--bg-tint-50)] hover:shadow-md transition-all"
                >
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-28 h-20 rounded-xl object-cover shrink-0 bg-[var(--bg-tint-100)]"
                    />
                  ) : (
                    <div className="w-28 h-20 rounded-xl shrink-0 bg-gradient-to-br from-[var(--brand-900)] via-[var(--brand-700)] to-[var(--brand-500)] text-white/95 flex flex-col items-center justify-center gap-1 p-2 text-center">
                      <FileText className="w-5 h-5 text-[var(--accent-200)]" />
                      <span className="text-[10px] font-semibold line-clamp-1">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                  )}
                  <div className="min-w-0 flex flex-col justify-between">
                    <div>
                      <span className="inline-block rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-800)] px-2.5 py-0.5 text-[11px] font-semibold">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      <h4 className="font-head font-semibold text-sm text-[var(--brand-900)] mt-1 line-clamp-2 group-hover:text-[var(--brand-600)]">
                        {item.title}
                      </h4>
                    </div>
                    <div className="text-xs text-[var(--muted)]">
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
      <section className="surface-sky border-y border-[var(--border-accent)] py-14">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Documents Card */}
          <div className="lg:col-span-7 weave hero-wash rounded-[22px] p-6 sm:p-8 text-white flex flex-col justify-between shadow-[var(--shadow)] ring-1 ring-[var(--accent-300)]/25">
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 flex justify-center">
                <img
                  src="/images/hotels-cover.svg"
                  alt="เอกสารสำคัญ"
                  className="w-40 rounded-xl shadow-2xl -rotate-3 border-2 border-[var(--accent-300)]/55"
                />
              </div>
              <div className="sm:col-span-8 space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-200)]">
                  <FileText className="w-4 h-4 text-[var(--accent-300)]" />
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
                      className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] hover:opacity-95 text-[var(--brand-950)] font-semibold px-4 py-2 text-sm shadow-md"
                    >
                      <Download className="w-4 h-4" />
                      ดาวน์โหลด ({primaryDoc.fileType} · {primaryDoc.fileSize})
                    </a>
                  ) : (
                    <Link
                      href="/documents"
                      className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] hover:opacity-95 text-[var(--brand-950)] font-semibold px-4 py-2 text-sm shadow-md"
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
                    <span className="inline-block rounded bg-[var(--accent-300)] text-[var(--brand-950)] font-bold px-1.5 py-0.5 text-[10px]">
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
          <div className="lg:col-span-5 rounded-[22px] bg-white/95 backdrop-blur-sm border border-[var(--border-accent)] p-6 flex flex-col justify-between shadow-[var(--shadow-sm)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-head font-semibold text-xl text-[var(--brand-900)]">
                  กิจกรรมไฮไลต์
                </h2>
                <Link
                  href="/schedule"
                  className="text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)] inline-flex items-center gap-1"
                >
                  ทั้งหมด <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="space-y-3">
                {data.highlights.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 items-start rounded-xl border border-[var(--border-subtle)] p-3.5 bg-gradient-to-r from-[var(--bg-paper)] to-[var(--bg-tint-50)]"
                  >
                    <div className="shrink-0 w-16 rounded-lg bg-gradient-to-b from-[var(--brand-900)] to-[var(--brand-700)] text-white text-center py-2 px-1 shadow-sm">
                      <div className="text-[11px] text-[var(--accent-200)] font-semibold">
                        {item.dayLabel.split("·")[0]}
                      </div>
                      <div className="text-xs font-bold mt-0.5">
                        {item.dayLabel.split("·")[1] || item.dateText}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-head font-semibold text-sm text-[var(--brand-900)]">
                        {item.title}
                      </h3>
                      <div className="text-xs text-[var(--muted)] mt-1">
                        {item.timeRange} · {item.venueName}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/schedule"
              className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-[10px] border-[1.5px] border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold py-2.5 text-sm transition-colors"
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
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[var(--brand-900)] mt-1">
              ประเภทการแข่งขันทักษะ
            </h2>
          </div>
          <Link
            href="/competitions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
          >
            ดูรายการทั้งหมด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Reveal delay={0}>
            <Link
              href="/competitions?type=PROFESSIONAL"
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cat1-from)] via-[var(--cat1-via)] to-[var(--cat1-to)] text-white p-6 shadow-[var(--shadow)] ring-1 ring-white/20"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/15 blur-xl pointer-events-none" />
              <Wrench className="absolute -right-4 -bottom-4 w-28 h-28 text-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={proCount || 6} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะวิชาชีพ
              </div>
              <p className="text-xs text-white/85 mt-1">
                กลุ่มอุตสาหกรรม บริหารธุรกิจ ไอที คหกรรม
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-200)] group-hover:gap-2 transition-all">
                ดูรายการ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <Link
              href="/competitions?type=BASIC"
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cat2-from)] via-[var(--cat2-via)] to-[var(--cat2-to)] text-white p-6 shadow-[var(--shadow)] ring-1 ring-white/20"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/20 blur-xl pointer-events-none" />
              <Layers className="absolute -right-4 -bottom-4 w-28 h-28 text-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={basicCount || 3} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะพื้นฐาน
              </div>
              <p className="text-xs text-white/85 mt-1">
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
              className="card-lift block group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cat3-from)] via-[var(--cat3-via)] to-[var(--cat3-to)] text-white p-6 shadow-[var(--shadow)] ring-1 ring-white/20"
            >
              <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/20 blur-xl pointer-events-none" />
              <Sparkles className="absolute -right-4 -bottom-4 w-28 h-28 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12" />
              <div className="text-3xl font-head font-bold">
                <CountUp target={shortCount || 2} />
              </div>
              <div className="font-head font-semibold text-lg mt-1">
                ทักษะระยะสั้น
              </div>
              <p className="text-xs text-white/90 mt-1">
                วิชาชีพระยะสั้น หัตถกรรมและบริการสร้างสรรค์
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-100)] group-hover:gap-2 transition-all">
                ดูรายการ <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </Reveal>
        </div>

        {/* Stat Band */}
        <Reveal delay={120}>
          <div className="mt-6 relative overflow-hidden grid grid-cols-2 md:grid-cols-4 rounded-2xl bg-white border border-[var(--border-accent)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] shadow-[var(--shadow-sm)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-[var(--brand-900)] via-[var(--brand-600)] to-[var(--accent-500)] absolute top-0 left-0 right-0" />
            {[
              { num: data.competitions.length || 75, label: "รายการแข่งขันในระบบ" },
              { num: data.venues.length || 9, label: "สนามแข่งขันหลัก" },
              { num: 5, label: "วันจัดงาน" },
              { num: data.accommodations.length || 8, label: "ที่พักแนะนำในระบบ" },
            ].map((stat, idx) => (
              <div key={idx} className="p-5 text-center hover:bg-[var(--bg-tint-50)] transition-colors">
                <div className="font-head font-bold text-2xl sm:text-3xl bg-gradient-to-r from-[var(--brand-900)] via-[var(--brand-600)] to-[var(--accent-500)] bg-clip-text text-transparent">
                  <CountUp target={stat.num} />
                </div>
                <div className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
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
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] hover:border-[var(--accent-400)] hover:bg-[var(--bg-tint-50)] hover:-translate-y-0.5 px-4 py-2 text-sm text-[var(--brand-900)] shadow-sm transition-all"
              >
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-500)]" />
                <span>{v.name}</span>
                <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-800)] px-2 py-0.5 text-xs font-bold">
                  {v._count.competitions}
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Section 7: Accommodation by Area */}
      <section className="surface-sky border-y border-[var(--border-accent)] py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="eyebrow">ที่พักจังหวัดเชียงใหม่</span>
              <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[var(--brand-900)] mt-1">
                ที่พักแยกตามโซนพื้นที่
              </h2>
            </div>
            <Link
              href="/accommodation"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
            >
              ดูรายชื่อที่พักทั้งหมด <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {areas.map((a, idx) => (
              <Reveal key={a.area} delay={idx * 60}>
                <Link
                  href={`/accommodation?area=${encodeURIComponent(a.area)}`}
                  className="card-lift block rounded-2xl bg-white border border-[var(--border-accent)] border-t-[3px] border-t-[var(--accent-500)] hover:border-[var(--brand-500)] p-4 shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-center gap-2 text-[var(--brand-900)] font-head font-semibold">
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--accent-500)] to-[var(--brand-600)] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <MapPin className="w-3.5 h-3.5" />
                    </span>
                    <span>{a.area}</span>
                  </div>
                  <div className="mt-2.5 text-sm text-[var(--ink)]">
                    <strong>{a.count}</strong> แห่ง
                  </div>
                  <div className="text-xs text-[var(--muted)]">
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
            <h2 className="font-head font-semibold text-2xl sm:text-3xl text-[var(--brand-900)] mt-1">
              ภาพกิจกรรม
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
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
