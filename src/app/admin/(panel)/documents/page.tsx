import { ExternalLink, HardDrive, Pencil, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import { FileAttachmentField } from "@/components/FileAttachmentField";
import {
  createDocumentAction,
  deleteDocumentAction,
  deleteUploadedFileAction,
  updateDocumentAction,
} from "@/app/admin/actions";
import { formatFileSize } from "@/lib/files";
import { DOCUMENT_CATEGORY_LABELS, formatThaiDate } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {

  const [docs, uploadedFiles] = await Promise.all([
    prisma.documentItem
      .findMany({ orderBy: { publishedAt: "desc" } })
      .catch(() => []),
    prisma.uploadedFile
      .findMany({
        select: {
          id: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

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

        {/* Uploaded Files Manager */}
        <section className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-[var(--brand-600)]" />
            <div>
              <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
                ไฟล์ที่อัปโหลดเก็บไว้ในระบบ ({uploadedFiles.length} ไฟล์)
              </h2>
              <p className="text-xs text-[var(--muted)]">
                ไฟล์รูปภาพ โลโก้ และเอกสารที่อัปโหลดผ่านหลังบ้าน (หากลบไฟล์ที่กำลังใช้งานอยู่ ระบบจะล้างลิงก์ที่อ้างอิงให้อัตโนมัติ)
              </p>
            </div>
          </div>

          {uploadedFiles.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              ยังไม่มีไฟล์ที่อัปโหลดเก็บไว้ในฐานข้อมูล
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {uploadedFiles.map((f) => (
                <div
                  key={f.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[var(--brand-900)] truncate">
                      {f.fileName}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      /api/files/{f.id} · {f.mimeType} · {formatFileSize(f.sizeBytes)} · อัปโหลดเมื่อ {formatThaiDate(f.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/api/files/${f.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white text-[var(--brand-600)] hover:bg-[var(--bg-tint-50)] px-2.5 py-1 text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> เปิดดู
                    </a>
                    <AdminForm
                      action={deleteUploadedFileAction}
                      confirmMessage={`ยืนยันลบไฟล์ "${f.fileName}" ออกจากฐานข้อมูล?`}
                      successMessage="ลบไฟล์ออกจากฐานข้อมูลเรียบร้อยแล้ว"
                    >
                      <input type="hidden" name="id" value={f.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> ลบไฟล์
                      </button>
                    </AdminForm>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
    </div>
  );
}
