import { Calendar } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ScheduleClient } from "@/components/ScheduleClient";
import { getScheduleDataCached } from "@/lib/public-data";
import { getSiteSettingsSafe } from "@/lib/settings";

export const revalidate = 60;

export default async function SchedulePage() {
  const [s, items] = await Promise.all([
    getSiteSettingsSafe(),
    getScheduleDataCached(),
  ]);

  return (
    <>
      <PageHero
        title="กำหนดการ"
        subtitle={`${s.dateRangeText} · สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่`}
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "กำหนดการ" }]}
        icon={<Calendar className="w-7 h-7" />}
      />
      <section className="max-w-7xl mx-auto px-4 py-10">
        <ScheduleClient items={items} />
      </section>
    </>
  );
}
