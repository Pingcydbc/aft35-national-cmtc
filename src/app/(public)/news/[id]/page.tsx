import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Eye, Newspaper } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { AttachmentBox } from "@/components/AttachmentBox";
import { prisma } from "@/lib/prisma";
import { formatThaiDate, NEWS_CATEGORY_LABELS } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const newsId = Number(id);
  if (!Number.isInteger(newsId)) notFound();

  const item = await prisma.news.findUnique({ where: { id: newsId } });
  if (!item) notFound();

  await prisma.news
    .update({ where: { id: newsId }, data: { views: { increment: 1 } } })
    .catch(() => {});

  const recentNews = await prisma.news.findMany({
    where: { id: { not: newsId } },
    orderBy: { publishedAt: "desc" },
    take: 5,
  });

  return (
    <>
      <PageHero
        title="ข่าวประชาสัมพันธ์"
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "ข่าวประชาสัมพันธ์", href: "/news" },
          { label: item.title },
        ]}
        icon={<Newspaper className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <article className="lg:col-span-8 bg-white rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-600)] px-3 py-0.5 text-xs font-semibold">
              {NEWS_CATEGORY_LABELS[item.category]}
            </span>
            {item.isFeatured && (
              <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--accent-600)] px-3 py-0.5 text-xs font-semibold">
                ข่าวเด่น
              </span>
            )}
          </div>

          <h2 className="font-head font-bold text-2xl sm:text-3xl text-[var(--brand-900)]">
            {item.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[var(--muted)] pb-5 border-b border-[var(--border-subtle)]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--brand-500)]" />
              {formatThaiDate(item.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[var(--brand-600)]" />
              อ่าน {item.views + 1} ครั้ง
            </span>
          </div>

          {item.coverImage && (
            <img
              src={item.coverImage}
              alt={item.title}
              className="mt-6 w-full rounded-xl border border-[var(--border-subtle)] max-h-[380px] object-cover"
            />
          )}

          <div className="mt-6 text-[#1f2433] whitespace-pre-line leading-relaxed text-base">
            {item.content}
          </div>

          {item.attachmentUrl && (
            <div className="mt-6">
              <AttachmentBox
                url={item.attachmentUrl}
                name={item.attachmentName}
                title="เอกสารแนบประกอบข่าว"
              />
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
            >
              <ArrowLeft className="w-4 h-4" />
              กลับหน้ารวมข่าวสาร
            </Link>
          </div>
        </article>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-5">
            <h3 className="font-head font-semibold text-lg text-[var(--brand-900)] mb-4">
              ข่าวล่าสุด
            </h3>
            <ul className="space-y-3">
              {recentNews.map((n) => (
                <li key={n.id} className="border-b border-[var(--border-subtle)] pb-3 last:border-none last:pb-0">
                  <Link
                    href={`/news/${n.id}`}
                    className="font-medium text-sm text-[var(--brand-900)] hover:text-[var(--brand-600)] line-clamp-2"
                  >
                    {n.title}
                  </Link>
                  <div className="text-xs text-[var(--muted)] mt-1">
                    {formatThaiDate(n.publishedAt)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
