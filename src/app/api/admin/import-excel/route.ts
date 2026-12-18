import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { importParsedExcelToDb } from "@/lib/excel-db";
import { parseCompetitionExcel } from "@/lib/excel-importer";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const action = String(formData.get("action") || "preview");
    const mode = String(formData.get("mode") || "replace") as "replace" | "upsert";
    const updateSiteSettings = String(formData.get("updateSiteSettings")) === "true";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "กรุณาเลือกไฟล์ Excel (.xlsx หรือ .xls)" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const parsed = parseCompetitionExcel(buffer);

    if (action === "preview") {
      return NextResponse.json({
        ok: true,
        parsed: {
          format: parsed.format,
          sheetName: parsed.sheetName,
          meta: parsed.meta,
          venues: parsed.venues,
          competitions: parsed.competitions,
          warnings: parsed.warnings,
        },
      });
    }

    const summary = await importParsedExcelToDb(parsed, {
      mode,
      updateSiteSettings,
    });

    return NextResponse.json({
      ok: true,
      imported: summary,
      meta: parsed.meta,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "ไม่สามารถประมวลผลไฟล์ Excel ได้";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
