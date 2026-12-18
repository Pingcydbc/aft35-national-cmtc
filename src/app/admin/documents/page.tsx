import { redirect } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { AdminForm } from "@/components/AdminForm";
import {
  createDocumentAction,
  deleteDocumentAction,
  updateDocumentAction,
} from "@/app/admin/actions";
import { getAdminSession } from "@/lib/auth";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const docs = await prisma.documentItem
    .findMany({ orderBy: { publishedAt: "desc" } })
    .catch(() => []);

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-8">
        <h1 className="font-head font-bold text-2xl text-[#450a0a]">
          จัดการเอกสารและสูจิบัตร
        </h1>

        <AdminForm
          action={createDocumentAction}
          successMessage="เพิ่มเอกสารใหม่เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[#e6e3d9] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[#450a0a]">
            เพิ่มเอกสารใหม่
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              required
              name="title"
              placeholder="ชื่อเอกสาร *"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <select
              name="category"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            >
              <option value="GUIDE">คู่มือ/เกณฑ์การแข่งขัน</option>
              <option value="OFFICIAL">หนังสือราชการ/ประกาศ</option>
              <option value="SOUVENIR">สูจิบัตร</option>
              <option value="OTHER">เอกสารอื่น ๆ</option>
            </select>
            <input
              required
              name="description"
              placeholder="คำอธิบาย *"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="fileType"
              defaultValue="PDF"
              placeholder="ประเภทไฟล์"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="fileSize"
              defaultValue="2.0 MB"
              placeholder="ขนาดไฟล์"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="fileUrl"
              defaultValue="/documents"
              placeholder="ลิงก์ไฟล์หรือหน้าปลายทาง"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="isFeatured" />
            <span>แนะนำหน้าแรก</span>
          </label>
          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-semibold px-5 py-2 text-sm"
            >
              บันทึกเอกสาร
            </button>
          </div>
        </AdminForm>

        <div className="space-y-3">
          {docs.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl bg-white border border-[#e6e3d9] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-[#450a0a]">{d.title}</div>
                  <div className="text-xs text-[#677089]">
                    {DOCUMENT_CATEGORY_LABELS[d.category]} ({d.fileType} · {d.fileSize})
                    · ดาวน์โหลด {d.downloads} ครั้ง
                  </div>
                </div>
                <AdminForm
                  action={deleteDocumentAction}
                  confirmMessage={`ยืนยันลบเอกสาร "${d.title}"?`}
                  successMessage="ลบเอกสารเรียบร้อยแล้ว"
                  className="shrink-0"
                >
                  <input type="hidden" name="id" value={d.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> ลบ
                  </button>
                </AdminForm>
              </div>

              <details className="border-t border-[#e6e3d9] pt-2.5">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#991b1b] hover:text-[#c98d16]">
                  <Pencil className="w-3.5 h-3.5" />
                  แก้ไขเอกสารนี้
                </summary>
                <AdminForm
                  action={updateDocumentAction}
                  successMessage="บันทึกการแก้ไขเอกสารเรียบร้อยแล้ว"
                  className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                >
                  <input type="hidden" name="id" value={d.id} />
                  <input
                    required
                    name="title"
                    defaultValue={d.title}
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="category"
                    defaultValue={d.category}
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  >
                    <option value="GUIDE">คู่มือ/เกณฑ์การแข่งขัน</option>
                    <option value="OFFICIAL">หนังสือราชการ/ประกาศ</option>
                    <option value="SOUVENIR">สูจิบัตร</option>
                    <option value="OTHER">เอกสารอื่น ๆ</option>
                  </select>
                  <input
                    required
                    name="description"
                    defaultValue={d.description}
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="fileType"
                    defaultValue={d.fileType}
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="fileSize"
                    defaultValue={d.fileSize}
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="fileUrl"
                    defaultValue={d.fileUrl}
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-1.5 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 text-xs sm:col-span-2">
                    <input
                      type="checkbox"
                      name="isFeatured"
                      defaultChecked={d.isFeatured}
                    />
                    <span>แนะนำหน้าแรก</span>
                  </label>
                  <div className="text-right">
                    <button
                      type="submit"
                      className="rounded-[10px] bg-[#e3a72f] hover:bg-[#c98d16] text-[#450a0a] font-semibold px-4 py-1.5 text-xs"
                    >
                      บันทึกการแก้ไข
                    </button>
                  </div>
                </AdminForm>
              </details>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
