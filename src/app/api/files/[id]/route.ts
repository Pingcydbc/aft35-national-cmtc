import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const INLINE_SAFE_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
]);

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const fileId = Number(id);
  if (!Number.isInteger(fileId) || fileId <= 0) {
    return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
  }

  const file = await prisma.uploadedFile.findUnique({ where: { id: fileId } });
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const url = new URL(req.url);
  const forceDownload = url.searchParams.get("download") === "1";
  const canInline = !forceDownload && INLINE_SAFE_MIME_TYPES.has(file.mimeType);
  const dispositionType = canInline ? "inline" : "attachment";
  const encodedName = encodeURIComponent(file.fileName);
  const fallbackAscii =
    file.fileName.replace(/[^\x20-\x7E]/g, "_") || `file-${file.id}`;

  return new NextResponse(new Uint8Array(file.data), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType || "application/octet-stream",
      "Content-Length": String(file.sizeBytes),
      "Content-Disposition": `${dispositionType}; filename="${fallbackAscii}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
