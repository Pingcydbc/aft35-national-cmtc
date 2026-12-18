import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      senderName?: string;
      senderEmail?: string;
      senderPhone?: string;
      organization?: string;
      subject?: string;
      message?: string;
    };

    const senderName = body.senderName?.trim();
    const senderEmail = body.senderEmail?.trim();
    const subject = body.subject?.trim();
    const message = body.message?.trim();

    if (!senderName || !senderEmail || !subject || !message) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const created = await prisma.contactMessage.create({
      data: {
        senderName,
        senderEmail,
        senderPhone: body.senderPhone?.trim() || null,
        organization: body.organization?.trim() || null,
        subject,
        message,
      },
    });

    return NextResponse.json({ id: created.id, ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อความได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
