import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const competitions = await prisma.competition.findMany({
    include: { venue: { select: { name: true } } },
    orderBy: { code: "asc" },
  });

  const rows = competitions.map((c) => ({
    รหัส: c.code,
    ชื่อรายการแข่งขัน: c.title,
    ประเภท: c.type,
    ระดับ: c.level,
    กลุ่มวิชา: c.subjectGroup,
    วันแข่งขัน: c.competitionDate,
    ลงทะเบียน: c.registrationTime,
    ประชุมชี้แจง: c.briefingTime,
    เวลาแข่งขัน: c.competitionTime,
    สนามแข่งขัน: c.venue.name,
    ห้องแข่งขัน: c.room,
    ผู้ประสานงาน: c.coordinatorName,
    เบอร์โทร: c.coordinatorPhone,
    คณะกรรมการ: c.committeeChair,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "รายการแข่งขัน");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="competitions-export.xlsx"',
    },
  });
}
