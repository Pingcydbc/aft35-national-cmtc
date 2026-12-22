import { Pencil, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import {
  createScheduleAction,
  deleteScheduleAction,
  updateScheduleAction,
} from "@/app/admin/actions";
import { SCHEDULE_CATEGORY_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSchedulePage() {

  const items = await prisma.scheduleItem
    .findMany({ orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }] })
    .catch(() => []);

  return (
    <div className="space-y-8">
        <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
          จัดการกำหนดการ
        </h1>

        <AdminForm
          action={createScheduleAction}
          successMessage="เพิ่มกิจกรรมในกำหนดการเรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
            เพิ่มกิจกรรมในกำหนดการ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              type="number"
              name="dayIndex"
              defaultValue={1}
              placeholder="ลำดับวัน (1-5)"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="dayLabel"
              defaultValue="วันที่ 1 · 8 ก.พ."
              placeholder="ป้ายวัน"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="dateText"
              defaultValue="จันทร์ 8 ก.พ. 2570"
              placeholder="วันที่เต็ม"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="timeRange"
              defaultValue="09:00 - 12:00 น."
              placeholder="ช่วงเวลา"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="title"
              placeholder="ชื่อกิจกรรม *"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <select
              name="category"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              <option value="CEREMONY">พิธีการ</option>
              <option value="COMPETITION">การแข่งขัน</option>
              <option value="MEETING">ประชุม</option>
              <option value="ACTIVITY">กิจกรรม</option>
              <option value="OTHER">อื่น ๆ</option>
            </select>
            <input
              required
              name="venueName"
              placeholder="สถานที่ *"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="room"
              placeholder="ห้อง / อาคาร"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="isHighlight" />
            <span>แสดงในกิจกรรมไฮไลต์หน้าแรก</span>
          </label>
          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
            >
              บันทึกกำหนดการ
            </button>
          </div>
        </AdminForm>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-[var(--muted)]">
                    <span className="font-semibold text-[var(--brand-900)]">
                      {item.dayLabel}
                    </span>{" "}
                    · {item.timeRange} ·{" "}
                    <span className="text-[var(--brand-500)] font-semibold">
                      [{SCHEDULE_CATEGORY_LABELS[item.category]}]
                    </span>
                  </div>
                  <div className="font-medium text-[var(--brand-900)] text-sm mt-0.5">
                    {item.title}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {item.venueName} {item.room ? `· ${item.room}` : ""}
                  </div>
                </div>
                <AdminForm
                  action={deleteScheduleAction}
                  confirmMessage={`ยืนยันลบกิจกรรม "${item.title}"?`}
                  successMessage="ลบกำหนดการเรียบร้อยแล้ว"
                  className="shrink-0"
                >
                  <input type="hidden" name="id" value={item.id} />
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
                  แก้ไขกิจกรรมนี้
                </summary>
                <AdminForm
                  action={updateScheduleAction}
                  successMessage="บันทึกการแก้ไขกำหนดการเรียบร้อยแล้ว"
                  className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <input
                    required
                    type="number"
                    name="dayIndex"
                    defaultValue={item.dayIndex}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="dayLabel"
                    defaultValue={item.dayLabel}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="dateText"
                    defaultValue={item.dateText}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="timeRange"
                    defaultValue={item.timeRange}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="title"
                    defaultValue={item.title}
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="category"
                    defaultValue={item.category}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  >
                    <option value="CEREMONY">พิธีการ</option>
                    <option value="COMPETITION">การแข่งขัน</option>
                    <option value="MEETING">ประชุม</option>
                    <option value="ACTIVITY">กิจกรรม</option>
                    <option value="OTHER">อื่น ๆ</option>
                  </select>
                  <input
                    required
                    name="venueName"
                    defaultValue={item.venueName}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="room"
                    defaultValue={item.room || ""}
                    placeholder="ห้อง/อาคาร"
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      name="isHighlight"
                      defaultChecked={item.isHighlight}
                    />
                    <span>ไฮไลต์หน้าแรก</span>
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
