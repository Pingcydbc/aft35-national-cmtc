import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getDownloadHref } from "@/lib/files";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const docId = Number(id);
  if (!Number.isInteger(docId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const doc = await prisma.documentItem.findUnique({ where: { id: docId } });
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.documentItem
    .update({
      where: { id: docId },
      data: { downloads: { increment: 1 } },
    })
    .catch(() => {});
  revalidateTag("site-data");

  const resolved = getDownloadHref(doc.fileUrl);
  const targetUrl = resolved.startsWith("http")
    ? resolved
    : new URL(resolved, req.url).toString();

  return NextResponse.redirect(targetUrl);
}
