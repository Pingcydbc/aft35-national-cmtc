import { Pencil, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import { FileAttachmentField } from "@/components/FileAttachmentField";
import {
  createDocumentAction,
  deleteDocumentAction,
  updateDocumentAction,
} from "@/app/admin/actions";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {

  const docs = await prisma.documentItem
    .findMany({ orderBy: { publishedAt: "desc" } })
    .catch(() => []);

  return (
    <div className="space-y-8">
        <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
          จัดการเอกสารและสูจิบัตร
        </h1>

        <AdminForm
          action={createDocumentAction}
          successMessage="เพิ่มเอกสารใหม่เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
            เพิ่มเอกสารใหม่
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              required
              name="title"
              placeholder="ชื่อเอกสาร *"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <select
              name="category"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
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
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <FileAttachmentField
                urlName="fileUrl"
                fileNameField=""
                withDocumentMeta
                initialUrl="/documents"
                initialFileType="PDF"
                initialFileSize="2.0 MB"
                label="ไฟล์เอกสารหรือลิงก์ปลายทาง"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="isFeatured" />
            <span>แนะนำหน้าแรก</span>
          </label>
          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
            >
              บันทึกเอกสาร
            </button>
          </div>
        </AdminForm>

        <div className="space-y-3">
          {docs.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-[var(--brand-900)]">{d.title}</div>
                  <div className="text-xs text-[var(--muted)]">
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

              <details className="border-t border-[var(--border-subtle)] pt-2.5">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]">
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
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="category"
                    defaultValue={d.category}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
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
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <FileAttachmentField
                      urlName="fileUrl"
                      fileNameField=""
                      withDocumentMeta
                      compact
                      initialUrl={d.fileUrl}
                      initialFileType={d.fileType}
                      initialFileSize={d.fileSize}
                      label="ไฟล์เอกสารหรือลิงก์ปลายทาง"
                    />
                  </div>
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
                      className="rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white font-semibold px-4 py-1.5 text-xs"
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
  );
}
