import { redirect } from "next/navigation";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { AdminForm } from "@/components/AdminForm";
import {
  createVenueAction,
  deleteVenueAction,
  updateVenueAction,
} from "@/app/admin/actions";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminVenuesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const venues = await prisma.venue
    .findMany({
      include: { _count: { select: { competitions: true } } },
      orderBy: { id: "asc" },
    })
    .catch(() => []);

  return (
    <AdminShell adminName={session.name}>
      <div className="space-y-8">
        <div>
          <h1 className="font-head font-bold text-2xl text-[#450a0a]">
            จัดการสนามแข่งขัน
          </h1>
          <p className="text-sm text-[#677089]">
            เพิ่ม แก้ไข หรือลบสถานที่จัดการแข่งขัน (รวมถึงที่อยู่ ลิงก์แผนที่ และคำอธิบาย)
          </p>
        </div>

        <AdminForm
          action={createVenueAction}
          successMessage="เพิ่มสนามแข่งขันใหม่เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[#e6e3d9] p-6 shadow-sm space-y-4"
        >
          <h2 className="font-head font-semibold text-lg text-[#450a0a]">
            เพิ่มสนามแข่งขันใหม่
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              required
              name="name"
              placeholder="ชื่อสนามแข่งขัน *"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="shortName"
              placeholder="ชื่อย่อ เช่น วท.เชียงใหม่"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="address"
              defaultValue="จังหวัดเชียงใหม่"
              placeholder="ที่อยู่"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="mapUrl"
              placeholder="ลิงก์ Google Maps (ว่างได้ ระบบสร้างอัตโนมัติ)"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <input
              name="description"
              placeholder="คำอธิบายสนามแข่งขัน"
              className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
            <select
              name="imageUrl"
              defaultValue="/images/venue-tech.svg"
              className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            >
              <option value="/images/venue-tech.svg">ภาพประกอบ: เทคนิค</option>
              <option value="/images/venue-voc.svg">ภาพประกอบ: อาชีวศึกษา</option>
              <option value="/images/venue-poly.svg">ภาพประกอบ: สารพัดช่าง</option>
              <option value="/images/venue-school.svg">ภาพประกอบ: สถานศึกษา</option>
              <option value="/images/venue-gym.svg">ภาพประกอบ: หอประชุม/พิธี</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="isOpeningVenue" />
            <span>เป็นสถานที่จัดพิธีเปิด</span>
          </label>
          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-semibold px-5 py-2 text-sm"
            >
              บันทึกสนามแข่งขัน
            </button>
          </div>
        </AdminForm>

        <div className="space-y-4">
          {venues.map((v) => (
            <div
              key={v.id}
              className="rounded-2xl bg-white border border-[#e6e3d9] p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#c98d16]" />
                    <span className="font-head font-semibold text-base text-[#450a0a]">
                      {v.name}
                    </span>
                    <span className="rounded-full bg-[#fee2e2] text-[#991b1b] px-2.5 py-0.5 text-xs font-semibold">
                      {v.shortName}
                    </span>
                    <span className="rounded-full bg-[#fdf4e1] text-[#c98d16] px-2.5 py-0.5 text-xs font-semibold">
                      {v._count.competitions} รายการ
                    </span>
                  </div>
                  <div className="text-xs text-[#677089] mt-1">{v.address}</div>
                </div>
                <AdminForm
                  action={deleteVenueAction}
                  confirmMessage={`ยืนยันลบสนาม "${v.name}" และรายการแข่งขันในสนามนี้?`}
                  successMessage="ลบสนามแข่งขันเรียบร้อยแล้ว"
                >
                  <input type="hidden" name="id" value={v.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> ลบสนาม (พร้อมรายการ)
                  </button>
                </AdminForm>
              </div>

              <details className="border-t border-[#e6e3d9] pt-3">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#991b1b] hover:text-[#c98d16]">
                  <Pencil className="w-3.5 h-3.5" />
                  แก้ไขข้อมูลสนามนี้
                </summary>
                <AdminForm
                  action={updateVenueAction}
                  successMessage="บันทึกการแก้ไขสนามแข่งขันเรียบร้อยแล้ว"
                  className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                >
                  <input type="hidden" name="id" value={v.id} />
                  <input
                    required
                    name="name"
                    defaultValue={v.name}
                    placeholder="ชื่อสนาม"
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  />
                  <input
                    name="shortName"
                    defaultValue={v.shortName}
                    placeholder="ชื่อย่อ"
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  />
                  <input
                    name="address"
                    defaultValue={v.address}
                    placeholder="ที่อยู่"
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  />
                  <input
                    name="mapUrl"
                    defaultValue={v.mapUrl}
                    placeholder="ลิงก์ Google Maps"
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  />
                  <input
                    name="description"
                    defaultValue={v.description || ""}
                    placeholder="คำอธิบาย"
                    className="sm:col-span-2 rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  />
                  <select
                    name="imageUrl"
                    defaultValue={v.imageUrl || "/images/venue-tech.svg"}
                    className="rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-xs"
                  >
                    <option value="/images/venue-tech.svg">ภาพประกอบ: เทคนิค</option>
                    <option value="/images/venue-voc.svg">ภาพประกอบ: อาชีวศึกษา</option>
                    <option value="/images/venue-poly.svg">ภาพประกอบ: สารพัดช่าง</option>
                    <option value="/images/venue-school.svg">ภาพประกอบ: สถานศึกษา</option>
                    <option value="/images/venue-gym.svg">ภาพประกอบ: หอประชุม/พิธี</option>
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs sm:col-span-2">
                    <input
                      type="checkbox"
                      name="isOpeningVenue"
                      defaultChecked={v.isOpeningVenue}
                    />
                    <span>เป็นสถานที่จัดพิธีเปิด</span>
                  </label>
                  <div className="sm:text-right">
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
