import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { AttachmentBox } from "@/components/AttachmentBox";
import { ensureMigrated35 } from "@/lib/migrate-35";
import { prisma } from "@/lib/prisma";
import { formatThaiDate } from "@/lib/labels";

export const revalidate = 60;

const SIBLING_PAGES = [
  { slug: "about", label: "เกี่ยวกับการจัดงาน" },
  { slug: "souvenir-shirt", label: "เสื้อและเข็มที่ระลึก" },
  { slug: "expense-guide", label: "การเบิกค่าใช้จ่ายในการดำเนินงาน" },
  { slug: "travel", label: "การเดินทางมาจังหวัดเชียงใหม่" },
  { slug: "tourism", label: "ท่องเที่ยวและของดีเมืองเชียงใหม่" },
];

export default async function InfoSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  await ensureMigrated35(prisma);

  const page = await prisma.infoPage
    .findUnique({ where: { slug } })
    .catch(() => null);

  if (!page) notFound();

  return (
    <>
      <PageHero
        title={page.title}
        subtitle={page.subtitle}
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "ข้อมูลเพิ่มเติม" },
          { label: page.title },
        ]}
        icon={<BookOpen className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <article className="lg:col-span-8 bg-white rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8 shadow-sm space-y-6">
          {slug === "souvenir-shirt" && (
            <img
              src="/images/promo-skillwear.svg"
              alt={page.title}
              className="w-full max-w-sm mx-auto rounded-2xl border border-[var(--border-subtle)]"
            />
          )}

          <div className="whitespace-pre-line text-[#1f2433] leading-relaxed text-base">
            {page.content}
          </div>

          {page.attachmentUrl && (
            <AttachmentBox
              url={page.attachmentUrl}
              name={page.attachmentName}
              title="เอกสารดาวน์โหลดเพิ่มเติม"
            />
          )}

          <div className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--muted)]">
            ปรับปรุงล่าสุด {formatThaiDate(page.updatedAt)}
          </div>
        </article>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-5">
            <h2 className="font-head font-semibold text-lg text-[var(--brand-900)] mb-3">
              ข้อมูลเพิ่มเติม
            </h2>
            <ul className="space-y-1.5 text-sm">
              {SIBLING_PAGES.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/info/${item.slug}`}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 transition-colors ${
                      item.slug === slug
                        ? "bg-[var(--brand-900)] text-white font-semibold"
                        : "hover:bg-white text-[#1f2433]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 space-y-2.5">
            <h2 className="font-head font-semibold text-lg text-[var(--brand-900)] mb-2">
              เมนูสำคัญ
            </h2>
            <Link
              href="/accommodation"
              className="block text-center rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white font-semibold py-2.5 text-sm"
            >
              ค้นหาที่พักในจังหวัดเชียงใหม่
            </Link>
            <Link
              href="/venues"
              className="block text-center rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold py-2.5 text-sm"
            >
              แผนที่และสนามแข่งขัน
            </Link>
            <Link
              href="/contact"
              className="block text-center rounded-[10px] border border-[var(--border-subtle)] text-[#1f2433] hover:bg-[var(--bg-tint-50)] font-semibold py-2.5 text-sm"
            >
              ติดต่อผู้ประสานงาน
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
