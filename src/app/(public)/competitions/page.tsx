import { Trophy } from "lucide-react";
import { CompetitionsClient } from "@/components/CompetitionsClient";
import { PageHero } from "@/components/PageHero";
import { getCompetitionsDataCached } from "@/lib/public-data";

export const revalidate = 60;

export default async function CompetitionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; venue?: string }>;
}) {
  const params = await searchParams;
  const initialVenueId = params.venue ? Number(params.venue) : undefined;
  const { competitions, venues } = await getCompetitionsDataCached();

  return (
    <>
      <PageHero
        title="รายการแข่งขัน"
        subtitle="ค้นหาและกรองรายการแข่งขันทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะระยะสั้น"
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "การแข่งขัน" },
          { label: "รายการแข่งขัน" },
        ]}
        icon={<Trophy className="w-7 h-7" />}
      />
      <section className="max-w-7xl mx-auto px-4 py-10">
        <CompetitionsClient
          competitions={competitions}
          venues={venues}
          initialType={params.type}
          initialVenueId={
            initialVenueId && Number.isInteger(initialVenueId)
              ? initialVenueId
              : undefined
          }
        />
      </section>
    </>
  );
}
