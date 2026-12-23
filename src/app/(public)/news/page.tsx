import Link from "next/link";
import { Eye, Newspaper, Paperclip, Search } from "lucide-react";
import { NewsCategory } from "@prisma/client";
import { PageHero } from "@/components/PageHero";
import { getAllNewsCached } from "@/lib/public-data";
import { formatThaiDate, NEWS_CATEGORY_LABELS } from "@/lib/labels";

export const revalidate = 60;

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCat =
    params.category && params.category in NEWS_CATEGORY_LABELS
      ? (params.category as NewsCategory)
      : undefined;
  const query = params.q?.trim() || "";

  const rawNews = await getAllNewsCached();
  const counts: Record<string, number> = {};
  for (const item of rawNews) {
    counts[item.category] = (counts[item.category] || 0) + 1;
  }
  const qLower = query.toLowerCase();
  const allNews = rawNews.filter((item) => {
    if (activeCat && item.category !== activeCat) return false;
    if (
      qLower &&
      !item.title.toLowerCase().includes(qLower) &&
      !item.excerpt.toLowerCase().includes(qLower)
    ) {
      return false;
    }
    return true;
  });

  const totalCount = rawNews.length;

  return (
    <>
      <PageHero
        title="ข่าวประชาสัมพันธ์"
        subtitle="ติดตามข่าวสาร ประกาศ และความเคลื่อนไหวของการจัดการแข่งขัน"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ข่าวประชาสัมพันธ์" }]}
        icon={<Newspaper className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        {/* Filter Bar */}
        <div className="rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href={query ? `/news?q=${encodeURIComponent(query)}` : "/news"}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                !activeCat
                  ? "bg-[var(--brand-900)] text-white"
                  : "bg-white text-[#1f2433] border border-[var(--border-subtle)] hover:border-[var(--brand-600)]"
              }`}
            >
              ทั้งหมด ({totalCount})
            </Link>
            {(
              Object.keys(NEWS_CATEGORY_LABELS) as Array<
                keyof typeof NEWS_CATEGORY_LABELS
              >
            ).map((cat) => (
              <Link
                key={cat}
                href={`/news?category=${cat}${
                  query ? `&q=${encodeURIComponent(query)}` : ""
                }`}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeCat === cat
                    ? "bg-[var(--brand-900)] text-white"
                    : "bg-white text-[#1f2433] border border-[var(--border-subtle)] hover:border-[var(--brand-600)]"
                }`}
              >
                {NEWS_CATEGORY_LABELS[cat]} ({counts[cat] || 0})
              </Link>
            ))}
          </div>

          <form method="get" action="/news" className="flex gap-2">
            {activeCat && (
              <input type="hidden" name="category" value={activeCat} />
            )}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="ค้นหาข่าว..."
                className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-4 py-2 text-sm"
            >
              ค้นหา
            </button>
          </form>
        </div>

        {/* Grid */}
        {allNews.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-12 text-center text-[var(--muted)]">
            ไม่พบข่าวประชาสัมพันธ์ในหมวดหมู่หรือคำค้นหานี้
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allNews.map((item) => (
              <article
                key={item.id}
                className="group rounded-2xl bg-white border border-[var(--border-subtle)] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <Link href={`/news/${item.id}`} className="block aspect-video bg-[var(--bg-tint-100)] overflow-hidden">
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[var(--brand-900)] via-[var(--brand-700)] to-[var(--brand-500)] text-white flex flex-col items-center justify-center gap-2 p-6 text-center">
                      <Newspaper className="w-9 h-9 text-[var(--accent-200)]" />
                      <span className="text-xs font-semibold text-[var(--accent-100)]">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                  )}
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-600)] px-2.5 py-0.5 text-xs font-semibold">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      {item.isFeatured && (
                        <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--accent-600)] px-2.5 py-0.5 text-xs font-semibold">
                          ข่าวเด่น
                        </span>
                      )}
                      {item.attachmentUrl && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-tint-50)] text-[var(--brand-600)] border border-[var(--border-accent)] px-2.5 py-0.5 text-xs font-semibold">
                          <Paperclip className="w-3 h-3" />
                          มีไฟล์แนบ
                        </span>
                      )}
                    </div>
                    <h2 className="font-head font-semibold text-lg text-[var(--brand-900)] group-hover:text-[var(--brand-600)] line-clamp-2">
                      <Link href={`/news/${item.id}`}>{item.title}</Link>
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted)] line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>{formatThaiDate(item.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {item.views}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
