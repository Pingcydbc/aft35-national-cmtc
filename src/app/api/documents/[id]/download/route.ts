import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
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

  const targetUrl = doc.fileUrl.startsWith("http")
    ? doc.fileUrl
    : new URL(doc.fileUrl, "http://localhost:3000").pathname;

  return NextResponse.redirect(new URL(targetUrl, _req.url));
}
