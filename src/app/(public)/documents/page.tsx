import Link from "next/link";
import { BookOpen, Download, ExternalLink, FileText, Search } from "lucide-react";
import { DocumentCategory } from "@prisma/client";
import { PageHero } from "@/components/PageHero";
import { getAllDocumentsCached } from "@/lib/public-data";
import { DOCUMENT_CATEGORY_LABELS, formatThaiDate } from "@/lib/labels";
import { isOpenInNewTab } from "@/lib/files";

export const revalidate = 60;

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCat =
    params.category && params.category in DOCUMENT_CATEGORY_LABELS
      ? (params.category as DocumentCategory)
      : undefined;
  const query = params.q?.trim() || "";

  const rawDocs = await getAllDocumentsCached();
  const counts: Record<string, number> = {};
  for (const item of rawDocs) {
    counts[item.category] = (counts[item.category] || 0) + 1;
  }
  const qLower = query.toLowerCase();
  const docs = rawDocs.filter((doc) => {
    if (activeCat && doc.category !== activeCat) return false;
    if (
      qLower &&
      !doc.title.toLowerCase().includes(qLower) &&
      !doc.description.toLowerCase().includes(qLower)
    ) {
      return false;
    }
    return true;
  });

  const totalCount = rawDocs.length;

  return (
    <>
      <PageHero
        title="สูจิบัตรและเอกสาร"
        subtitle="ดาวน์โหลดคู่มือการแข่งขัน หนังสือราชการ และเอกสารประกอบการจัดงาน"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "สูจิบัตร/เอกสาร" }]}
        icon={<BookOpen className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        {/* Filter Bar */}
        <div className="rounded-2xl bg-[#fef2f2] border border-[#e6e3d9] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link
              href={query ? `/documents?q=${encodeURIComponent(query)}` : "/documents"}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                !activeCat
                  ? "bg-[#450a0a] text-white"
                  : "bg-white text-[#1f2433] border border-[#e6e3d9] hover:border-[#991b1b]"
              }`}
            >
              ทั้งหมด ({totalCount})
            </Link>
            {(
              Object.keys(DOCUMENT_CATEGORY_LABELS) as Array<
                keyof typeof DOCUMENT_CATEGORY_LABELS
              >
            ).map((cat) => (
              <Link
                key={cat}
                href={`/documents?category=${cat}${
                  query ? `&q=${encodeURIComponent(query)}` : ""
                }`}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeCat === cat
                    ? "bg-[#450a0a] text-white"
                    : "bg-white text-[#1f2433] border border-[#e6e3d9] hover:border-[#991b1b]"
                }`}
              >
                {DOCUMENT_CATEGORY_LABELS[cat]} ({counts[cat] || 0})
              </Link>
            ))}
          </div>

          <form method="get" action="/documents" className="flex gap-2">
            {activeCat && (
              <input type="hidden" name="category" value={activeCat} />
            )}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#677089] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="ค้นหาเอกสาร..."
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

        {/* Stacked Document Cards */}
        {docs.length === 0 ? (
          <div className="rounded-2xl border border-[#e6e3d9] bg-white p-12 text-center text-[#677089]">
            ไม่พบเอกสารในหมวดหมู่นี้
          </div>
        ) : (
          <div className="space-y-4">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl bg-white border border-[#e6e3d9] p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#fee2e2] text-[#991b1b] flex flex-col items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                    <span className="text-[10px] font-bold">{doc.fileType}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="rounded-full bg-[#fef2f2] text-[#991b1b] px-2.5 py-0.5 text-xs font-semibold">
                        {DOCUMENT_CATEGORY_LABELS[doc.category]}
                      </span>
                      {doc.isFeatured && (
                        <span className="rounded-full bg-[#fdf4e1] text-[#c98d16] px-2.5 py-0.5 text-xs font-semibold">
                          แนะนำ
                        </span>
                      )}
                    </div>
                    <h2 className="font-head font-semibold text-lg text-[#450a0a]">
                      {doc.title}
                    </h2>
                    <p className="text-sm text-[#677089] mt-0.5">
                      {doc.description}
                    </p>
                    <div className="text-xs text-[#677089] mt-2 flex flex-wrap gap-3">
                      <span>ขนาด {doc.fileSize}</span>
                      <span>· {formatThaiDate(doc.publishedAt)}</span>
                      <span>· ดาวน์โหลด {doc.downloads} ครั้ง</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {isOpenInNewTab(doc.fileUrl) ? (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#991b1b] text-[#991b1b] hover:bg-[#fee2e2] px-4 py-2 text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      เปิดดู
                    </a>
                  ) : (
                    <Link
                      href={doc.fileUrl}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#991b1b] text-[#991b1b] hover:bg-[#fee2e2] px-4 py-2 text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      เปิดดู
                    </Link>
                  )}
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#e3a72f] hover:bg-[#c98d16] text-[#450a0a] px-4 py-2 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    ดาวน์โหลด
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
