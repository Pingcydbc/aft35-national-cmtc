import { Check, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import {
  deleteMessageAction,
  markMessageReadAction,
} from "@/app/admin/actions";
import { formatThaiDate } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {

  const messages = await prisma.contactMessage
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);

  return (
    <div className="space-y-6">
        <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
          ข้อความติดต่อจากหน้าเว็บ
        </h1>

        {messages.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-10 text-center text-[var(--muted)]">
            ยังไม่มีข้อความติดต่อเข้ามา
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl bg-white border p-5 shadow-sm space-y-2 ${
                  m.isRead ? "border-[var(--border-subtle)]" : "border-[var(--accent-400)]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-head font-semibold text-base text-[var(--brand-900)]">
                        {m.subject}
                      </h2>
                      {!m.isRead && (
                        <span className="rounded-full bg-[var(--accent-400)] text-[var(--brand-950)] px-2.5 py-0.5 text-[11px] font-bold">
                          ยังไม่อ่าน
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      จาก {m.senderName} · {m.senderEmail}
                      {m.senderPhone ? ` · ${m.senderPhone}` : ""}
                      {m.organization ? ` · ${m.organization}` : ""}
                    </div>
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {formatThaiDate(m.createdAt)}
                  </div>
                </div>

                <p className="text-sm text-[var(--ink)] whitespace-pre-line pt-2 border-t border-[var(--border-subtle)]">
                  {m.message}
                </p>

                <div className="pt-2 flex gap-2 justify-end">
                  {!m.isRead && (
                    <AdminForm
                      action={markMessageReadAction}
                      successMessage="ทำเครื่องหมายว่าอ่านแล้ว"
                    >
                      <input type="hidden" name="id" value={m.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-tint-100)] text-[var(--brand-600)] hover:bg-[var(--brand-600)] hover:text-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> ทำเครื่องหมายว่าอ่านแล้ว
                      </button>
                    </AdminForm>
                  )}
                  <AdminForm
                    action={deleteMessageAction}
                    confirmMessage={`ยืนยันลบข้อความ "${m.subject}"?`}
                    successMessage="ลบข้อความเรียบร้อยแล้ว"
                  >
                    <input type="hidden" name="id" value={m.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> ลบ
                    </button>
                  </AdminForm>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
