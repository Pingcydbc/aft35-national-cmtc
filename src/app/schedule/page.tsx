import { Calendar } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { ScheduleClient } from "@/components/ScheduleClient";
import { prisma } from "@/lib/prisma";
import { getSiteSettingsSafe } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const s = await getSiteSettingsSafe();
  const items = await prisma.scheduleItem
    .findMany({
      orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }],
    })
    .catch(() => []);

  return (
    <PublicLayout>
      <PageHero
        title="กำหนดการ"
        subtitle={`${s.dateRangeText} · จังหวัดแพร่`}
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "กำหนดการ" }]}
        icon={<Calendar className="w-7 h-7" />}
      />
      <section className="max-w-7xl mx-auto px-4 py-10">
        <ScheduleClient items={items} />
      </section>
    </PublicLayout>
  );
}
