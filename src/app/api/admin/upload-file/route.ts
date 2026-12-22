import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { detectFileTypeLabel, formatFileSize } from "@/lib/files";
import { prisma } from "@/lib/prisma";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB (safe within Vercel Serverless 4.5 MB limit)

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "zip",
  "rar",
  "7z",
  "txt",
  "csv",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
]);

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "กรุณาเลือกไฟล์ที่ต้องการอัปโหลด" },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "ไฟล์ว่างเปล่า" }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          error:
            "ไฟล์มีขนาดเกิน 4 MB (กรุณาย่อไฟล์ หรือฝากไฟล์ใน Google Drive แล้ววางลิงก์แทน)",
        },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error:
            "ไม่รองรับนามสกุลไฟล์นี้ (รองรับ PDF, Word, Excel, PowerPoint, ZIP/RAR, CSV/TXT และรูปภาพ)",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const mimeType = file.type || "application/octet-stream";

    const saved = await prisma.uploadedFile.create({
      data: {
        fileName: file.name,
        mimeType,
        sizeBytes: file.size,
        data: buffer,
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
      },
    });

    return NextResponse.json({
      ok: true,
      id: saved.id,
      url: `/api/files/${saved.id}`,
      fileName: saved.fileName,
      fileType: detectFileTypeLabel(saved.fileName, saved.mimeType),
      fileSize: formatFileSize(saved.sizeBytes),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "อัปโหลดไฟล์ไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
