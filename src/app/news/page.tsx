import Link from "next/link";
import { Eye, Newspaper, Search } from "lucide-react";
import { NewsCategory } from "@prisma/client";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { prisma } from "@/lib/prisma";
import { formatThaiDate, NEWS_CATEGORY_LABELS } from "@/lib/labels";

export const dynamic = "force-dynamic";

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

  let allNews: Awaited<ReturnType<typeof prisma.news.findMany>> = [];
  let counts: Record<string, number> = {};

  try {
    const [items, grouped] = await Promise.all([
      prisma.news.findMany({
        where: {
          ...(activeCat ? { category: activeCat } : {}),
          ...(query
            ? {
                OR: [
                  { title: { contains: query, mode: "insensitive" } },
                  { excerpt: { contains: query, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      }),
      prisma.news.groupBy({
        by: ["category"],
        _count: { id: true },
      }),
    ]);
    allNews = items;
    counts = Object.fromEntries(grouped.map((g) => [g.category, g._count.id]));
  } catch {
    allNews = [];
  }

  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <PublicLayout>
      <PageHero
        title="ข่าวประชาสัมพันธ์"
        subtitle="ติดตามข่าวสาร ประกาศ และความเคลื่อนไหวของการจัดการแข่งขัน"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ข่าวประชาสัมพันธ์" }]}
        icon={<Newspaper className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        {/* Filter Bar */}
        <div className="rounded-2xl bg-[#fef2f2] border border-[#e6e3d9] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href={query ? `/news?q=${encodeURIComponent(query)}` : "/news"}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                !activeCat
                  ? "bg-[#450a0a] text-white"
                  : "bg-white text-[#1f2433] border border-[#e6e3d9] hover:border-[#991b1b]"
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
                    ? "bg-[#450a0a] text-white"
                    : "bg-white text-[#1f2433] border border-[#e6e3d9] hover:border-[#991b1b]"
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
              <Search className="w-4 h-4 text-[#677089] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="ค้นหาข่าว..."
                className="w-full rounded-[10px] border border-[#e6e3d9] bg-white pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-[10px] bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-semibold px-4 py-2 text-sm"
            >
              ค้นหา
            </button>
          </form>
        </div>

        {/* Grid */}
        {allNews.length === 0 ? (
          <div className="rounded-2xl border border-[#e6e3d9] bg-white p-12 text-center text-[#677089]">
            ไม่พบข่าวประชาสัมพันธ์ในหมวดหมู่หรือคำค้นหานี้
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allNews.map((item) => (
              <article
                key={item.id}
                className="group rounded-2xl bg-white border border-[#e6e3d9] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <Link href={`/news/${item.id}`} className="block aspect-video bg-[#fee2e2] overflow-hidden">
                  <img
                    src={item.coverImage || "/images/news-1.svg"}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="rounded-full bg-[#fee2e2] text-[#991b1b] px-2.5 py-0.5 text-xs font-semibold">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      {item.isFeatured && (
                        <span className="rounded-full bg-[#fdf4e1] text-[#c98d16] px-2.5 py-0.5 text-xs font-semibold">
                          ข่าวเด่น
                        </span>
                      )}
                    </div>
                    <h2 className="font-head font-semibold text-lg text-[#450a0a] group-hover:text-[#991b1b] line-clamp-2">
                      <Link href={`/news/${item.id}`}>{item.title}</Link>
                    </h2>
                    <p className="mt-2 text-sm text-[#677089] line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#e6e3d9] flex items-center justify-between text-xs text-[#677089]">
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
    </PublicLayout>
  );
}
