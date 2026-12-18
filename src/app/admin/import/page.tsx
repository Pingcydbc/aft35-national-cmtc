import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { ExcelImportClient } from "@/components/ExcelImportClient";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [venueCount, compCount] = await Promise.all([
    prisma.venue.count().catch(() => 0),
    prisma.competition.count().catch(() => 0),
  ]);

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-6">
        <div>
          <h1 className="font-head font-bold text-2xl text-[#450a0a]">
            นำเข้าข้อมูลจากไฟล์ Excel
          </h1>
          <p className="text-sm text-[#677089]">
            อัปโหลดตารางสถานที่และรายการแข่งขัน (.xlsx / .xls)
            เพื่ออัปเดตข้อมูลบนเว็บไซต์โดยอัตโนมัติ
          </p>
        </div>

        <ExcelImportClient
          currentVenueCount={venueCount}
          currentCompCount={compCount}
        />
      </div>
    </AdminShell>
  );
}
