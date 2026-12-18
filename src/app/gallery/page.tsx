import Link from "next/link";
import { Calendar, Image as ImageIcon } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const albums = await prisma.album
    .findMany({
      include: { _count: { select: { photos: true } } },
      orderBy: { id: "asc" },
    })
    .catch(() => []);

  return (
    <PublicLayout>
      <PageHero
        title="ภาพกิจกรรม"
        subtitle="ประมวลภาพอัตลักษณ์ สถานที่จัดการแข่งขัน และบรรยากาศกิจกรรม"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ภาพกิจกรรม" }]}
        icon={<ImageIcon className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10">
        {albums.length === 0 ? (
          <div className="rounded-2xl border border-[#e6e3d9] bg-white p-12 text-center text-[#677089]">
            ยังไม่มีอัลบั้มภาพกิจกรรม
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album) => (
              <Link
                key={album.id}
                href={`/gallery/${album.id}`}
                className="group rounded-2xl bg-white border border-[#e6e3d9] overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] bg-[#fee2e2] relative overflow-hidden">
                  <img
                    src={album.coverUrl}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-[#450a0a]/85 text-white px-3 py-1 text-xs font-semibold">
                    {album._count.photos} ภาพ
                  </span>
                </div>
                <div className="p-5">
                  <span className="inline-block rounded-full bg-[#fdf4e1] text-[#c98d16] px-2.5 py-0.5 text-xs font-semibold">
                    {album.category}
                  </span>
                  <h2 className="font-head font-semibold text-lg text-[#450a0a] mt-2 group-hover:text-[#991b1b]">
                    {album.title}
                  </h2>
                  <div className="text-xs text-[#677089] mt-2 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {album.eventDate}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
