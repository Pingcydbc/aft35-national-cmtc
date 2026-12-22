import Link from "next/link";
import { Download, FileSpreadsheet, Pencil, Search, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import { FileAttachmentField } from "@/components/FileAttachmentField";
import {
  createCompetitionAction,
  deleteCompetitionAction,
  updateCompetitionAction,
} from "@/app/admin/actions";
import { COMPETITION_TYPE_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCompetitionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; venue?: string }>;
}) {

  const params = await searchParams;
  const query = params.q?.trim() || "";
  const venueFilter = params.venue ? Number(params.venue) : undefined;

  const [competitions, venues] = await Promise.all([
    prisma.competition
      .findMany({
        where: {
          ...(venueFilter ? { venueId: venueFilter } : {}),
          ...(query
            ? {
                OR: [
                  { code: { contains: query, mode: "insensitive" } },
                  { title: { contains: query, mode: "insensitive" } },
                  { subjectGroup: { contains: query, mode: "insensitive" } },
                  { coordinatorName: { contains: query, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: { venue: { select: { name: true } } },
        orderBy: { code: "asc" },
      })
      .catch(() => []),
    prisma.venue.findMany({ orderBy: { id: "asc" } }).catch(() => []),
  ]);

  return (
    <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
              จัดการรายการแข่งขัน ({competitions.length} รายการ)
            </h1>
            <p className="text-sm text-[var(--muted)]">
              เพิ่ม แก้ไข ลบรายการแข่งขัน หรืออัปโหลดไฟล์ Excel เพื่ออัปเดตทั้งชุด
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/import"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white font-semibold px-4 py-2 text-xs sm:text-sm"
            >
              <FileSpreadsheet className="w-4 h-4" />
              นำเข้าจาก Excel
            </Link>
            <a
              href="/api/admin/export-excel"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold px-4 py-2 text-xs sm:text-sm"
            >
              <Download className="w-4 h-4" />
              ส่งออก Excel
            </a>
          </div>
        </div>

        {/* Create Form */}
        <AdminForm
          action={createCompetitionAction}
          successMessage="เพิ่มรายการแข่งขันเรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
            เพิ่มรายการแข่งขัน
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              name="code"
              placeholder="รหัส เช่น PRO-76"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="title"
              placeholder="ชื่อรายการแข่งขัน *"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <select
              name="type"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              <option value="PROFESSIONAL">ทักษะวิชาชีพ</option>
              <option value="BASIC">ทักษะพื้นฐาน</option>
              <option value="SHORT_COURSE">ทักษะระยะสั้น</option>
            </select>
            <input
              name="level"
              defaultValue="ปวส."
              placeholder="ระดับ"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="subjectGroup"
              defaultValue="ช่างอุตสาหกรรม"
              placeholder="กลุ่มวิชา"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="competitionDate"
              defaultValue="8 - 12 ก.พ. 2570"
              placeholder="วันแข่งขัน"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <select
              required
              name="venueId"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <input
              name="room"
              placeholder="ห้องสอบ / อาคาร"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="coordinatorName"
              placeholder="ผู้ประสานงานสนาม"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="coordinatorPhone"
              placeholder="เบอร์โทรประสานงาน"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="committeeChair"
              placeholder="คณะกรรมการดำเนินงาน / วิทยาลัยเจ้าภาพ"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="registrationTime"
              defaultValue="08:00 - 08:30 น."
              placeholder="เวลาลงทะเบียน"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="briefingTime"
              defaultValue="08:30 - 09:00 น."
              placeholder="เวลาประชุมรายงานตัว"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="competitionTime"
              defaultValue="09:00 - 16:00 น."
              placeholder="เวลาแข่งขัน"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <FileAttachmentField
                urlName="attachmentUrl"
                fileNameField="attachmentName"
                compact
                label="ไฟล์เกณฑ์การแข่งขัน / เอกสารแนบ (ไม่บังคับ)"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
          >
            บันทึกรายการแข่งขัน
          </button>
        </AdminForm>

        {/* Search/Filter */}
        <form
          method="get"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="q"
              defaultValue={query}
              placeholder="ค้นหาด้วยรหัส, ชื่อทักษะ, กลุ่มวิชา, ผู้ประสานงาน..."
              className="w-full rounded-[10px] border border-[var(--border-subtle)] pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            name="venue"
            defaultValue={venueFilter ? String(venueFilter) : ""}
            className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
          >
            <option value="">ทุกสนามแข่งขัน</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-[10px] bg-[var(--brand-900)] text-white font-semibold px-4 py-2 text-sm"
          >
            ค้นหา
          </button>
        </form>

        {/* Editable List */}
        <div className="space-y-3">
          {competitions.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-[var(--brand-500)] font-bold">
                    {c.code} · {COMPETITION_TYPE_LABELS[c.type]} ({c.level}) ·{" "}
                    {c.subjectGroup}
                  </div>
                  <div className="font-semibold text-[var(--brand-900)] text-sm mt-0.5">
                    {c.title}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {c.venue.name} · {c.room} · {c.competitionDate} · ผู้ประสานงาน:{" "}
                    {c.coordinatorName} ({c.coordinatorPhone})
                  </div>
                </div>
                <AdminForm
                  action={deleteCompetitionAction}
                  confirmMessage={`ยืนยันลบรายการแข่งขัน "${c.title}"?`}
                  successMessage="ลบรายการแข่งขันเรียบร้อยแล้ว"
                  className="shrink-0"
                >
                  <input type="hidden" name="id" value={c.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> ลบ
                  </button>
                </AdminForm>
              </div>

              <details className="border-t border-[var(--border-subtle)] pt-2.5">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]">
                  <Pencil className="w-3.5 h-3.5" />
                  แก้ไขรายละเอียดรายการนี้
                </summary>
                <AdminForm
                  action={updateCompetitionAction}
                  successMessage="บันทึกการแก้ไขรายการแข่งขันเรียบร้อยแล้ว"
                  className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
                >
                  <input type="hidden" name="id" value={c.id} />
                  <input
                    required
                    name="code"
                    defaultValue={c.code}
                    placeholder="รหัส"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="title"
                    defaultValue={c.title}
                    placeholder="ชื่อรายการ"
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="type"
                    defaultValue={c.type}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  >
                    <option value="PROFESSIONAL">ทักษะวิชาชีพ</option>
                    <option value="BASIC">ทักษะพื้นฐาน</option>
                    <option value="SHORT_COURSE">ทักษะระยะสั้น</option>
                  </select>
                  <input
                    name="level"
                    defaultValue={c.level}
                    placeholder="ระดับ"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="subjectGroup"
                    defaultValue={c.subjectGroup}
                    placeholder="กลุ่มวิชา"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="competitionDate"
                    defaultValue={c.competitionDate}
                    placeholder="วันแข่งขัน"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="venueId"
                    defaultValue={c.venueId}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  >
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                  <input
                    name="room"
                    defaultValue={c.room}
                    placeholder="ห้อง/อาคาร"
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="coordinatorName"
                    defaultValue={c.coordinatorName}
                    placeholder="ผู้ประสานงานสนาม"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="coordinatorPhone"
                    defaultValue={c.coordinatorPhone}
                    placeholder="เบอร์โทร"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="registrationTime"
                    defaultValue={c.registrationTime}
                    placeholder="ลงทะเบียนรายงานตัว"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="briefingTime"
                    defaultValue={c.briefingTime}
                    placeholder="ประชุมรายงานตัว"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="competitionTime"
                    defaultValue={c.competitionTime}
                    placeholder="กำหนดการแข่งขัน"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="committeeChair"
                    defaultValue={c.committeeChair}
                    placeholder="คณะกรรมการดำเนินงาน"
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <div className="sm:col-span-2 lg:col-span-4">
                    <FileAttachmentField
                      urlName="attachmentUrl"
                      fileNameField="attachmentName"
                      compact
                      initialUrl={c.attachmentUrl}
                      initialFileName={c.attachmentName}
                      label="ไฟล์เกณฑ์การแข่งขัน / เอกสารแนบ"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4 text-right">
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
