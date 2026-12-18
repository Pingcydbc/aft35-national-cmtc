import { BedDouble } from "lucide-react";
import { AccommodationClient } from "@/components/AccommodationClient";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccommodationPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const params = await searchParams;
  const items = await prisma.accommodation
    .findMany({ orderBy: [{ area: "asc" }, { minPrice: "asc" }] })
    .catch(() => []);

  return (
    <PublicLayout>
      <PageHero
        title="ที่พักในจังหวัดแพร่"
        subtitle="ทำเนียบโรงแรม รีสอร์ท และโฮมสเตย์ใกล้สนามแข่งขันทั้ง 6 แห่ง"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ที่พัก" }]}
        icon={<BedDouble className="w-7 h-7" />}
      />
      <section className="max-w-7xl mx-auto px-4 py-10">
        <AccommodationClient items={items} initialArea={params.area} />
      </section>
    </PublicLayout>
  );
}
