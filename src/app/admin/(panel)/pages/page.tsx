import { AdminForm } from "@/components/AdminForm";
import { LogoField } from "@/components/LogoField";
import { FileAttachmentField } from "@/components/FileAttachmentField";
import {
  syncDatabaseTo35Action,
  updateInfoPageAction,
  updateSiteSettingsAction,
} from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { getSiteSettingsSafe } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminPagesSettingsPage() {

  const [settings, pages] = await Promise.all([
    getSiteSettingsSafe(),
    prisma.infoPage.findMany({ orderBy: { id: "asc" } }).catch(() => []),
  ]);

  return (
    <div className="space-y-8">
        <div>
          <h1 className="font-head font-bold text-2xl text-[#0a2463]">
            ตั้งค่าเว็บไซต์ & เนื้อหา CMS
          </h1>
          <p className="text-sm text-[#677089]">
            ปรับแก้ข้อมูลหลักของเว็บไซต์ ชื่องาน เจ้าภาพ วันที่จัดงาน แถบประกาศ และหน้าข้อมูลเพิ่มเติม
          </p>
        </div>

        <AdminForm
          action={syncDatabaseTo35Action}
          confirmMessage="ยืนยันปรับข้อความ 'ครั้งที่ 39' เป็น 'ครั้งที่ 35' ในฐานข้อมูลทั้งหมด (ตั้งค่าเว็บ ข่าว กำหนดการ เอกสาร อัลบั้ม สนาม และหน้าข้อมูลเพิ่มเติม)?"
          successMessage="อัปเดตข้อความในฐานข้อมูลทั้งหมดเป็น ครั้งที่ 35 และล้างแคชเรียบร้อยแล้ว"
          className="rounded-2xl bg-gradient-to-r from-[#eff8ff] to-[#e0f2fe] border border-[#38bdf8]/60 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="font-head font-semibold text-base text-[#05163f]">
              อัปเดตข้อมูลเก่าในฐานข้อมูลจาก &ldquo;ครั้งที่ 39&rdquo; เป็น &ldquo;ครั้งที่ 35&rdquo;
            </h2>
            <p className="text-xs text-[#556987] mt-0.5">
              ใช้ปุ่มนี้หากหน้าเว็บจริงยังดึงข้อความ &ldquo;ครั้งที่ 39&rdquo; ที่บันทึกไว้เดิมจากฐานข้อมูล (ไม่ลบรายการแข่งขันหรือไฟล์ที่อัปโหลดไว้)
            </p>
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-[10px] bg-gradient-to-r from-[#0f3896] via-[#1d4ed8] to-[#0284c7] hover:from-[#071e52] hover:to-[#0369a1] text-white font-semibold px-4 py-2 text-xs sm:text-sm shadow-sm"
          >
            อัปเดตฐานข้อมูลเป็น ครั้งที่ 35
          </button>
        </AdminForm>

        <AdminForm
          action={updateSiteSettingsAction}
          successMessage="บันทึกการตั้งค่าเว็บไซต์เรียบร้อยแล้ว"
          className="rounded-2xl bg-white border border-[#dbeafe] p-6 shadow-sm space-y-5"
        >
          <h2 className="font-head font-semibold text-lg text-[#0a2463]">
            ข้อมูลหลักของเว็บไซต์ (Site Settings)
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <LogoField
              name="heroLogoUrl"
              label="รูปตราสัญลักษณ์วงกลมหน้าแรก (Hero)"
              hint="รูปวงกลมใหญ่ด้านขวาของส่วนหัวหน้าแรก (แนะนำอัตราส่วน 1:1)"
              initialValue={settings.heroLogoUrl}
            />
            <LogoField
              name="brandLogoUrl"
              label="รูปโลโก้ Header และ Footer"
              hint="โลโก้เล็กด้านซ้ายบนแถบเมนูและด้านล่างเว็บไซต์"
              initialValue={settings.brandLogoUrl}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                ชื่อแบรนด์บน Header / Footer
              </label>
              <input
                name="brandTitle"
                defaultValue={settings.brandTitle}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                คำบรรยายใต้ชื่อแบรนด์
              </label>
              <input
                name="brandSubtitle"
                defaultValue={settings.brandSubtitle}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                หัวข้อหลักหน้าแรก (Hero Title)
              </label>
              <input
                name="heroTitle"
                defaultValue={settings.heroTitle}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                คำอธิบายใต้หัวข้อหลัก (Hero Subtitle)
              </label>
              <input
                name="heroSubtitle"
                defaultValue={settings.heroSubtitle}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                คำขวัญ / ธีมการจัดงาน
              </label>
              <input
                name="motto"
                defaultValue={settings.motto}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">เจ้าภาพจัดงาน</label>
              <input
                name="hostName"
                defaultValue={settings.hostName}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ช่วงวันที่จัดงาน</label>
              <input
                name="dateRangeText"
                defaultValue={settings.dateRangeText}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">สนามหลัก / จังหวัด</label>
              <input
                name="mainVenue"
                defaultValue={settings.mainVenue}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">สถานที่พิธีเปิด</label>
              <input
                name="openingVenue"
                defaultValue={settings.openingVenue}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                แบนเนอร์สถานะงาน (Status Badge)
              </label>
              <input
                name="statusBadge"
                defaultValue={settings.statusBadge}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <hr className="border-[#dbeafe]" />

          <h3 className="font-head font-semibold text-base text-[#0a2463]">
            แถบประกาศวิ่งด้านบน (Announcement Ticker)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">ป้ายกำกับ</label>
              <input
                name="tickerLabel"
                defaultValue={settings.tickerLabel}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">ลิงก์ปลายทาง</label>
              <input
                name="tickerUrl"
                defaultValue={settings.tickerUrl}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold mb-1">ข้อความวิ่ง Topbar</label>
              <input
                name="tickerText"
                defaultValue={settings.tickerText}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <hr className="border-[#dbeafe]" />

          <h3 className="font-head font-semibold text-base text-[#0a2463]">
            ประชาสัมพันธ์ของที่ระลึก & ข้อมูลติดต่อเจ้าภาพ
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Eyebrow ประชาสัมพันธ์</label>
              <input
                name="promoEyebrow"
                defaultValue={settings.promoEyebrow}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ลิงก์สั่งซื้อ/รายละเอียด</label>
              <input
                name="promoOrderUrl"
                defaultValue={settings.promoOrderUrl}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">หัวข้อการ์ดของที่ระลึก</label>
              <input
                name="promoTitle"
                defaultValue={settings.promoTitle}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                รายการจุดเด่น (บรรทัดละ 1 ข้อ)
              </label>
              <textarea
                name="promoChecklist"
                rows={4}
                defaultValue={settings.promoChecklist.join("\n")}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">หน่วยงานติดต่อ</label>
              <input
                name="contactOrg"
                defaultValue={settings.contactOrg}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">เบอร์โทรศัพท์ศูนย์ประสานงาน</label>
              <input
                name="contactPhone"
                defaultValue={settings.contactPhone}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">อีเมลติดต่อ</label>
              <input
                name="contactEmail"
                defaultValue={settings.contactEmail}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ที่อยู่</label>
              <input
                name="contactAddress"
                defaultValue={settings.contactAddress}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isEventEnded"
              defaultChecked={settings.isEventEnded}
            />
            <span>แสดงสถานะสิ้นสุดการแข่งขันแล้ว</span>
          </label>

          <div>
            <button
              type="submit"
              className="rounded-[10px] bg-[#1d4ed8] hover:bg-[#153e90] text-white font-semibold px-6 py-2.5 text-sm"
            >
              บันทึกการตั้งค่าเว็บทั้งหมด
            </button>
          </div>
        </AdminForm>

        <div className="space-y-4">
          <h2 className="font-head font-semibold text-lg text-[#0a2463]">
            แก้ไขหน้าข้อมูลเพิ่มเติม (`/info/[slug]`)
          </h2>
          {pages.map((p) => (
            <AdminForm
              key={p.id}
              action={updateInfoPageAction}
              successMessage={`อัปเดตหน้า /info/${p.slug} เรียบร้อยแล้ว`}
              className="rounded-2xl bg-white border border-[#dbeafe] p-6 shadow-sm space-y-3"
            >
              <input type="hidden" name="slug" value={p.slug} />
              <div className="text-xs font-mono text-[#0284c7] font-bold">
                /info/{p.slug}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  name="title"
                  defaultValue={p.title}
                  className="rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm font-semibold"
                />
                <input
                  name="subtitle"
                  defaultValue={p.subtitle}
                  className="rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
                />
              </div>
              <textarea
                name="content"
                rows={4}
                defaultValue={p.content}
                className="w-full rounded-[10px] border border-[#dbeafe] px-3 py-2 text-sm"
              />
              <FileAttachmentField
                urlName="attachmentUrl"
                fileNameField="attachmentName"
                compact
                initialUrl={p.attachmentUrl}
                initialFileName={p.attachmentName}
                label="ไฟล์แนบประจำหน้านี้ (ดาวน์โหลดได้บนหน้าเว็บ)"
              />
              <button
                type="submit"
                className="rounded-[10px] bg-[#0284c7] hover:bg-[#0369a1] text-white font-semibold px-4 py-1.5 text-xs"
              >
                อัปเดตหน้า {p.slug}
              </button>
            </AdminForm>
          ))}
        </div>
    </div>
  );
}
