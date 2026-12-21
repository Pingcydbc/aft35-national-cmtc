import { BedDouble } from "lucide-react";
import { AccommodationClient } from "@/components/AccommodationClient";
import { PageHero } from "@/components/PageHero";
import { getAccommodationDataCached } from "@/lib/public-data";

export const revalidate = 60;

export default async function AccommodationPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const params = await searchParams;
  const items = await getAccommodationDataCached();

  return (
    <>
      <PageHero
        title="ที่พักในจังหวัดเชียงใหม่"
        subtitle="ทำเนียบโรงแรม รีสอร์ท และที่พักใกล้สนามแข่งขันจังหวัดเชียงใหม่"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ที่พัก" }]}
        icon={<BedDouble className="w-7 h-7" />}
      />
      <section className="max-w-7xl mx-auto px-4 py-10">
        <AccommodationClient items={items} initialArea={params.area} />
      </section>
    </>
  );
}
