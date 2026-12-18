import { Award, MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PublicLayout } from "@/components/PublicLayout";
import { VenuesClient } from "@/components/VenuesClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VenuesPage() {
  const venues = await prisma.venue
    .findMany({
      include: {
        competitions: {
          select: {
            id: true,
            code: true,
            title: true,
            room: true,
            competitionDate: true,
          },
          orderBy: { code: "asc" },
        },
      },
      orderBy: { id: "asc" },
    })
    .catch(() => []);

  return (
    <PublicLayout>
      <PageHero
        title="สนามแข่งขัน"
        subtitle="ข้อมูลสถานที่จัดการแข่งขันทั้ง 6 แห่ง และสถานที่จัดพิธีเปิดจังหวัดแพร่"
        breadcrumbs={[
          { label: "หน้าแรก", href: "/" },
          { label: "การแข่งขัน" },
          { label: "สนามแข่งขัน" },
        ]}
        icon={<MapPin className="w-7 h-7" />}
      />

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-10">
        <VenuesClient venues={venues} />

        {/* Opening Ceremony Venue Card */}
        <div className="rounded-2xl bg-[#450a0a] text-white overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-[#e3a72f]/30">
          <div className="md:col-span-5 bg-[#7f1d1d]">
            <img
              src="/images/opening-venue.svg"
              alt="โรงแรมแพร่นครา"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f7d37e]">
              <Award className="w-4 h-4" />
              สถานที่จัดพิธีเปิดและประชุมชี้แจง
            </span>
            <h2 className="font-head font-semibold text-2xl">
              โรงแรมแพร่นครา (ห้องแกรนด์บอลรูม)
            </h2>
            <p className="text-sm text-white/80">
              จุดลงทะเบียนกลาง คณะกรรมการดำเนินงาน พิธีเปิดการประชุมวิชาการ อวท.
              ระดับภาคเหนือ ครั้งที่ 38 และจุดรับของที่ระลึก
            </p>
            <div className="pt-1">
              <a
                href="https://maps.google.com/?q=โรงแรมแพร่นครา"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#e3a72f] hover:bg-[#c98d16] text-[#450a0a] font-semibold px-4 py-2 text-sm"
              >
                <MapPin className="w-4 h-4" />
                เปิดพิกัด Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
