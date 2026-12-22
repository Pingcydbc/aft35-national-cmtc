import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { getContactDataCached } from "@/lib/public-data";
import { getSiteSettingsSafe } from "@/lib/settings";

export const revalidate = 60;

export default async function ContactPage() {
  const [s, { coordinators, competitions }] = await Promise.all([
    getSiteSettingsSafe(),
    getContactDataCached(),
  ]);

  return (
    <>
      <PageHero
        title="ติดต่อผู้ประสานงาน"
        subtitle="ศูนย์ประสานงานกลาง ผู้ประสานงานฝ่ายต่างๆ และแบบฟอร์มติดต่อสอบถาม"
        breadcrumbs={[{ label: "หน้าแรก", href: "/" }, { label: "ติดต่อ" }]}
        icon={<Phone className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[var(--brand-600)] font-head font-semibold">
              <MapPin className="w-5 h-5 text-[var(--accent-500)]" />
              ศูนย์ประสานงาน
            </div>
            <div className="text-sm text-[#1f2433] mt-2">{s.contactOrg}</div>
            <div className="text-xs text-[var(--muted)] mt-1">{s.contactAddress}</div>
          </div>
          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[var(--brand-600)] font-head font-semibold">
              <Phone className="w-5 h-5 text-[var(--accent-500)]" />
              โทรศัพท์ติดต่อ
            </div>
            <a
              href={`tel:${s.contactPhone.replace(/[^0-9]/g, "")}`}
              className="block text-lg font-bold text-[var(--brand-900)] hover:text-[var(--brand-500)] mt-2"
            >
              {s.contactPhone}
            </a>
            <div className="text-xs text-[var(--muted)] mt-1">เวลาราชการ 08:30 - 16:30 น.</div>
          </div>
          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[var(--brand-600)] font-head font-semibold">
              <Mail className="w-5 h-5 text-[var(--accent-500)]" />
              อีเมลประสานงาน
            </div>
            <a
              href={`mailto:${s.contactEmail}`}
              className="block text-sm font-semibold text-[var(--brand-900)] hover:text-[var(--brand-500)] mt-2 break-all"
            >
              {s.contactEmail}
            </a>
            <div className="text-xs text-[var(--muted)] mt-1">หรือส่งข้อความผ่านแบบฟอร์มด้านล่าง</div>
          </div>
        </div>

        {/* Department Coordinators */}
        <div>
          <h2 className="font-head font-semibold text-2xl text-[var(--brand-900)] mb-5">
            ติดต่อตามฝ่ายงาน
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {coordinators.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 text-center shadow-sm flex flex-col items-center justify-between"
              >
                <div className="flex flex-col items-center">
                  <img
                    src="/images/avatar.svg"
                    alt={c.name}
                    className="w-20 h-20 rounded-full mb-3"
                  />
                  <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--accent-600)] px-2.5 py-0.5 text-[11px] font-semibold">
                    {c.role}
                  </span>
                  <h3 className="font-head font-semibold text-sm text-[var(--brand-900)] mt-2">
                    {c.name}
                  </h3>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{c.affiliation}</p>
                </div>
                <a
                  href={`tel:${c.phone.replace(/[^0-9]/g, "")}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {c.phone}
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form + Venue Coordinators Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <ContactForm />
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[var(--border-subtle)] shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-tint-50)]">
              <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
                ผู้ประสานงานสนามและคณะกรรมการดำเนินงาน
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[var(--brand-900)] text-white font-head">
                    <th className="py-3 px-4">รายการแข่งขัน</th>
                    <th className="py-3 px-4">สนาม</th>
                    <th className="py-3 px-4">ผู้ประสานงาน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {competitions.map((comp) => (
                    <tr key={comp.id} className="hover:bg-[var(--bg-tint-50)]/60">
                      <td className="py-3 px-4 font-medium text-[var(--brand-900)]">
                        {comp.title}
                      </td>
                      <td className="py-3 px-4 text-[var(--muted)]">
                        {comp.venue.name}
                      </td>
                      <td className="py-3 px-4">
                        <div>{comp.coordinatorName}</div>
                        <div className="text-xs text-[var(--brand-500)]">
                          {comp.coordinatorPhone}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
