import { Award, MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { VenuesClient } from "@/components/VenuesClient";
import { getVenuesDataCached } from "@/lib/public-data";

export const revalidate = 60;

export default async function VenuesPage() {
  const venues = await getVenuesDataCached();

  return (
    <>
      <PageHero
        title="สนามแข่งขัน"
        subtitle={`ข้อมูลสถานที่จัดการแข่งขัน ${venues.length} แห่ง · การแข่งขันทักษะ อวท. ระดับชาติ ครั้งที่ 35`}
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "การแข่งขัน" },
          { label: "สนามแข่งขัน" },
        ]}
        icon={<MapPin className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-10">
        <VenuesClient venues={venues} />

        {/* Host Venue Card */}
        <div className="rounded-2xl weave hero-wash text-white overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[var(--accent-300)]/35 shadow-[var(--shadow)]">
          <div className="md:col-span-5 bg-[var(--brand-800)]">
            <img
              src="/images/opening-venue.svg"
              alt="สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative z-10 md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-200)]">
              <Award className="w-4 h-4 text-[var(--accent-300)]" />
              เจ้าภาพหลักและศูนย์ประสานงานกลาง
            </span>
            <h2 className="font-head font-semibold text-2xl">
              สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่
            </h2>
            <p className="text-sm text-white/85">
              เจ้าภาพหลักการจัดงานประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35 ประจำปีการศึกษา 2569
              ระหว่างวันที่ 8 - 12 กุมภาพันธ์ 2570 ณ จังหวัดเชียงใหม่
            </p>
            <div className="pt-1">
              <a
                href="https://maps.google.com/?q=สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่"
                target="_blank"
                rel="noreferrer"
                className="btn-shine inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[var(--accent-400)] to-[var(--accent-300)] hover:opacity-95 text-[var(--brand-950)] font-semibold px-4 py-2 text-sm shadow-md"
              >
                <MapPin className="w-4 h-4" />
                เปิดพิกัด Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
