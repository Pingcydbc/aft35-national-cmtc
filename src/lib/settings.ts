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
  promoEyebrow: "ประชาสัมพันธ์ · ร้านค้าออนไลน์",
  promoTitle: "เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 และสินค้าที่ระลึก",
  promoChecklist: [
    "เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 (รหัส POLO-CMTC-87) ราคา ฿280 - ฿300",
    "เนื้อผ้า Dry Tech / CoolPlus ระบายอากาศดี ปักตรา อวท. ระดับชาติ ครบไซส์ S - 6XL (รอบอก 38\" - 54\")",
    "ดูแบบสินค้าเพิ่มเติม (เช่น เสื้อโปโลนักศึกษา และเสื้อแจ็คเก็ต) และสั่งจองออนไลน์ได้ที่ CMTC Shop",
  ],
  promoOrderUrl: "https://shop.cmtc.ac.th/",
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
  ["site-settings-v35-shop"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getSiteSettingsSafe() {
  try {
    return await fetchSiteSettingsCached();
  } catch {
    return DEFAULT_SITE_SETTING;
  }
}
