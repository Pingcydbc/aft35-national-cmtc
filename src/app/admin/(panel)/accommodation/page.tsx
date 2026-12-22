import { Pencil, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import {
  createAccommodationAction,
  deleteAccommodationAction,
  updateAccommodationAction,
} from "@/app/admin/actions";
import { ACCOMMODATION_TYPE_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminAccommodationPage() {

  const items = await prisma.accommodation
    .findMany({ orderBy: [{ area: "asc" }, { minPrice: "asc" }] })
    .catch(() => []);

  return (
    <div className="space-y-8">
        <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
          จัดการข้อมูลที่พัก
        </h1>

        <AdminForm
          action={createAccommodationAction}
          successMessage="เพิ่มที่พักใหม่เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
            เพิ่มที่พักใหม่
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              name="name"
              placeholder="ชื่อที่พัก *"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <select
              name="type"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            >
              <option value="HOTEL">โรงแรม</option>
              <option value="RESORT">รีสอร์ท</option>
              <option value="HOMESTAY">โฮมสเตย์/เกสต์เฮาส์</option>
            </select>
            <input
              required
              name="area"
              defaultValue="ในเมือง"
              placeholder="โซนพื้นที่"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="address"
              placeholder="ที่อยู่ *"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              name="minPrice"
              defaultValue={550}
              placeholder="ราคาต่ำสุด"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              name="maxPrice"
              defaultValue={1200}
              placeholder="ราคาสูงสุด"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              required
              name="phone"
              placeholder="เบอร์โทรศัพท์ *"
              className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
            <input
              name="distanceNote"
              placeholder="หมายเหตุระยะทาง"
              className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
          >
            บันทึกที่พัก
          </button>
        </AdminForm>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-[var(--brand-900)]">{item.name}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {ACCOMMODATION_TYPE_LABELS[item.type]} · {item.area} ·{" "}
                    {item.minPrice} - {item.maxPrice} ฿ · {item.phone}
                  </div>
                </div>
                <AdminForm
                  action={deleteAccommodationAction}
                  confirmMessage={`ยืนยันลบที่พัก "${item.name}"?`}
                  successMessage="ลบข้อมูลที่พักเรียบร้อยแล้ว"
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
                  แก้ไขที่พักนี้
                </summary>
                <AdminForm
                  action={updateAccommodationAction}
                  successMessage="บันทึกการแก้ไขที่พักเรียบร้อยแล้ว"
                  className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <input
                    required
                    name="name"
                    defaultValue={item.name}
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <select
                    name="type"
                    defaultValue={item.type}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  >
                    <option value="HOTEL">โรงแรม</option>
                    <option value="RESORT">รีสอร์ท</option>
                    <option value="HOMESTAY">โฮมสเตย์/เกสต์เฮาส์</option>
                  </select>
                  <input
                    required
                    name="area"
                    defaultValue={item.area}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="address"
                    defaultValue={item.address}
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    type="number"
                    name="minPrice"
                    defaultValue={item.minPrice}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    type="number"
                    name="maxPrice"
                    defaultValue={item.maxPrice}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    name="phone"
                    defaultValue={item.phone}
                    className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
                  <input
                    name="distanceNote"
                    defaultValue={item.distanceNote || ""}
                    placeholder="ระยะทาง"
                    className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                  />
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
