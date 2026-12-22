import { unstable_cache } from "next/cache";
import { ensureMigrated35 } from "./migrate-35";
import { prisma } from "./prisma";

export const DEFAULT_SITE_SETTING = {
  id: 1,
  brandTitle: "อวท. ระดับชาติ ครั้งที่ 35",
  brandSubtitle: "วิทยาลัยเทคนิคเชียงใหม่",
  brandLogoUrl: "/images/aft35-logo.jpg",
  heroLogoUrl: "/images/aft35-logo.jpg",
  heroTitle: "การประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35",
  heroSubtitle:
    "การแข่งขันทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะวิชาชีพระยะสั้น ประจำปีการศึกษา 2569",
  motto: "“วิศวกรอาชีวะ สร้างสรรค์นวัตกรรม สืบสานภูมิปัญญา สู่สากล”",
  hostName: "เจ้าภาพ วิทยาลัยเทคนิคเชียงใหม่",
  dateRangeText: "8 - 12 กุมภาพันธ์ 2570",
  mainVenue: "วิทยาลัยเทคนิคเชียงใหม่",
  openingVenue: "วิทยาลัยเทคนิคเชียงใหม่",
  statusBadge: "เปิดให้บริการตารางสถานที่และรายการแข่งขันระดับชาติ 75 รายการ",
  isEventEnded: false,
  tickerLabel: "ประกาศ",
  tickerText:
    "วิทยาลัยเทคนิคเชียงใหม่ ยินดีต้อนรับสู่การแข่งขันทักษะ อวท. ระดับชาติ ครั้งที่ 35 (8 - 12 ก.พ. 2570) — ตรวจสอบตารางสนามแข่งขันและข้อมูลที่พักได้ที่นี่",
  tickerUrl: "/competitions",
  promoEyebrow: "ประชาสัมพันธ์",
  promoTitle: "เสื้อโปโลและเข็มที่ระลึก อวท. ระดับชาติ ครั้งที่ 35",
  promoChecklist: [
    "ผ้าไมโครทอพิเศษ ระบายอากาศได้ดี ลายอัตลักษณ์ล้านนาร่วมสมัย",
    "มีทั้งทรงตรง (ชาย) และทรงเข้ารูป (หญิง) ครบทุกไซส์ XS - 4XL",
    "เข็มกลัดที่ระลึกประดับตราสัญลักษณ์งานระดับชาติ ครั้งที่ 35",
    "ตรวจสอบตารางไซส์และหลักเกณฑ์การจัดส่งได้ในหน้าข้อมูลเพิ่มเติม",
    "รายได้ส่วนหนึ่งสนับสนุนกิจกรรมองค์การนักวิชาชีพฯ ระดับชาติ",
  ],
  promoOrderUrl: "/info/souvenir-shirt",
  contactOrg: "วิทยาลัยเทคนิคเชียงใหม่ (งานศูนย์ดิจิทัลและสื่อสารองค์กร)",
  contactPhone: "053-217-708 / 065-464-9325",
  contactEmail: "digital@cmtc.ac.th",
  contactAddress:
    "วิทยาลัยเทคนิคเชียงใหม่ 9 ถ.เวียงแก้ว ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
  visitorToday: 11,
  visitorTotal: 1057,
};

const fetchSiteSettingsCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    const setting = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    return setting ?? DEFAULT_SITE_SETTING;
  },
  ["site-settings-v35-logo"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getSiteSettingsSafe() {
  try {
    return await fetchSiteSettingsCached();
  } catch {
    return DEFAULT_SITE_SETTING;
  }
}
