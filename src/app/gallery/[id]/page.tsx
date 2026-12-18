import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";
import { LightboxGallery } from "@/components/LightboxGallery";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GalleryAlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const albumId = Number(id);
  if (!Number.isInteger(albumId)) notFound();

  const album = await prisma.album.findUnique({
    where: { id: albumId },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });
  if (!album) notFound();

  return (
    <PublicLayout>
      <PageHero
        title={album.title}
        subtitle={`${album.eventDate} · ${album.photos.length} ภาพ`}
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "ภาพกิจกรรม", href: "/gallery" },
          { label: album.title },
        ]}
        icon={<ImageIcon className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-6">
        <LightboxGallery photos={album.photos} />

        <div className="pt-4">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#991b1b] hover:text-[#c98d16]"
          >
            <ArrowLeft className="w-4 h-4" />
            อัลบั้มทั้งหมด
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
