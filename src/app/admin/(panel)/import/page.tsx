import { ExcelImportClient } from "@/components/ExcelImportClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {

  const [venueCount, compCount] = await Promise.all([
    prisma.venue.count().catch(() => 0),
    prisma.competition.count().catch(() => 0),
  ]);

  return (
    <div className="space-y-6">
        <div>
          <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
            นำเข้าข้อมูลจากไฟล์ Excel
          </h1>
          <p className="text-sm text-[var(--muted)]">
            อัปโหลดตารางสถานที่และรายการแข่งขัน (.xlsx / .xls)
            เพื่ออัปเดตข้อมูลบนเว็บไซต์โดยอัตโนมัติ
          </p>
        </div>

        <ExcelImportClient
          currentVenueCount={venueCount}
          currentCompCount={compCount}
        />
    </div>
  );
}
