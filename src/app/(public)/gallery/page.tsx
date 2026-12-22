import Link from "next/link";
import { Calendar, Image as ImageIcon } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { getGalleryAlbumsCached } from "@/lib/public-data";

export const revalidate = 60;

export default async function GalleryPage() {
  const albums = await getGalleryAlbumsCached();

  return (
    <>
      <PageHero
        title="ภาพกิจกรรม"
        subtitle="ประมวลภาพอัตลักษณ์ สถานที่จัดการแข่งขัน และบรรยากาศกิจกรรม"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ภาพกิจกรรม" }]}
        icon={<ImageIcon className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10">
        {albums.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-12 text-center text-[var(--muted)]">
            ยังไม่มีอัลบั้มภาพกิจกรรม
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album) => (
              <Link
                key={album.id}
                href={`/gallery/${album.id}`}
                className="group rounded-2xl bg-white border border-[var(--border-subtle)] overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] bg-[var(--bg-tint-100)] relative overflow-hidden">
                  <img
                    src={album.coverUrl}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-[var(--brand-900)]/85 text-white px-3 py-1 text-xs font-semibold">
                    {album._count.photos} ภาพ
                  </span>
                </div>
                <div className="p-5">
                  <span className="inline-block rounded-full bg-[var(--bg-tint-100)] text-[var(--accent-600)] px-2.5 py-0.5 text-xs font-semibold">
                    {album.category}
                  </span>
                  <h2 className="font-head font-semibold text-lg text-[var(--brand-900)] mt-2 group-hover:text-[var(--brand-600)]">
                    {album.title}
                  </h2>
                  <div className="text-xs text-[var(--muted)] mt-2 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {album.eventDate}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
