import { Pencil, Star, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import { FileAttachmentField } from "@/components/FileAttachmentField";
import {
  createNewsAction,
  deleteNewsAction,
  toggleNewsFeaturedAction,
  updateNewsAction,
} from "@/app/admin/actions";
import { formatThaiDate, NEWS_CATEGORY_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {

  const newsList = await prisma.news
    .findMany({ orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }] })
    .catch(() => []);

  return (
    <div className="space-y-8">
        <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
          จัดการข่าวประชาสัมพันธ์
        </h1>

        <AdminForm
          action={createNewsAction}
          successMessage="เพิ่มข่าวใหม่เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
            เพิ่มข่าว / ประกาศใหม่
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">หัวข้อข่าว *</label>
              <input
                required
                name="title"
                className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">หมวดหมู่</label>
              <select
                name="category"
                className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
              >
                <option value="NEWS">ข่าวประชาสัมพันธ์</option>
                <option value="ANNOUNCEMENT">ประกาศ</option>
                <option value="RESULT">ผลการแข่งขัน</option>
                <option value="GALLERY">ภาพกิจกรรม</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">ข้อความย่อ *</label>
            <input
              required
              name="excerpt"
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">เนื้อหาข่าว *</label>
            <textarea
              required
              name="content"
              rows={3}
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <FileAttachmentField
            urlName="attachmentUrl"
            fileNameField="attachmentName"
            label="ไฟล์แนบประกอบข่าว (เช่น ประกาศ PDF / แบบฟอร์ม)"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="isFeatured" />
            <span>ปักหมุดเป็นข่าวเด่น</span>
          </label>
          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
            >
              บันทึกข่าว
            </button>
          </div>
        </AdminForm>

        <div className="space-y-3">
          {newsList.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-[var(--muted)]">
                    <span className="font-semibold text-[var(--brand-500)]">
                      {NEWS_CATEGORY_LABELS[n.category]}
                    </span>{" "}
                    · {formatThaiDate(n.publishedAt)}
                  </div>
                  <div className="font-medium text-[var(--brand-900)] mt-0.5">{n.title}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <AdminForm
                    action={toggleNewsFeaturedAction}
                    successMessage="อัปเดตสถานะข่าวเด่นเรียบร้อยแล้ว"
                    className="inline"
                  >
                    <input type="hidden" name="id" value={n.id} />
                    <input type="hidden" name="current" value={String(n.isFeatured)} />
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${n.isFeatured
                        ? "bg-[var(--accent-400)] text-[var(--brand-900)]"
                        : "bg-gray-100 text-gray-600"
                        }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      {n.isFeatured ? "เด่น" : "ปกติ"}
                    </button>
                  </AdminForm>
                  <AdminForm
                    action={deleteNewsAction}
                    confirmMessage={`ยืนยันลบข่าว "${n.title}"?`}
                    successMessage="ลบข่าวเรียบร้อยแล้ว"
                    className="inline"
                  >
                    <input type="hidden" name="id" value={n.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> ลบ
                    </button>
                  </AdminForm>
                </div>
              </div>

              <details className="border-t border-[var(--border-subtle)] pt-2.5">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]">
                  <Pencil className="w-3.5 h-3.5" />
                  แก้ไขข่าวนี้
                </summary>
                <AdminForm
                  action={updateNewsAction}
                  successMessage="บันทึกการแก้ไขข่าวเรียบร้อยแล้ว"
                  className="mt-3 space-y-2.5"
                >
                  <input type="hidden" name="id" value={n.id} />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    <input
                      required
                      name="title"
                      defaultValue={n.title}
                      className="md:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                    />
                    <select
                      name="category"
                      defaultValue={n.category}
                      className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                    >
                      <option value="NEWS">ข่าวประชาสัมพันธ์</option>
                      <option value="ANNOUNCEMENT">ประกาศ</option>
                      <option value="RESULT">ผลการแข่งขัน</option>
                      <option value="GALLERY">ภาพกิจกรรม</option>
                    </select>
                  </div>
                  <input
                    required
                    name="excerpt"
                    defaultValue={n.excerpt}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <textarea
                    required
                    name="content"
                    rows={3}
                    defaultValue={n.content}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <FileAttachmentField
                    urlName="attachmentUrl"
                    fileNameField="attachmentName"
                    compact
                    initialUrl={n.attachmentUrl}
                    initialFileName={n.attachmentName}
                    label="ไฟล์แนบประกอบข่าว"
                  />
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        name="isFeatured"
                        defaultChecked={n.isFeatured}
                      />
                      <span>ปักหมุดเป็นข่าวเด่น</span>
                    </label>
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
