import fs from "node:fs";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { parseCompetitionExcel } from "../src/lib/excel-importer";
import { DEFAULT_SITE_SETTING } from "../src/lib/default-settings";

const prisma = new PrismaClient();

const NATIONAL_EXCEL_PATH =
  "D:\\aft38-north-web-analysis\\ตารางเจ้าภาพสถานที่จัดการแข่งขันทักษะ อวท. ระดับชาติ ครั้งที่ 35  9-12-69.xlsx";

async function main() {
  console.log("Seeding aft35_national database...");

  // 1. Admin Users (uses ADMIN_EMAIL / ADMIN_PASSWORD from env when configured)
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@aft39-national.local"
  )
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";
  const adminName = (
    process.env.ADMIN_NAME || "ผู้ดูแลระบบ สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่"
  ).trim();
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash, name: adminName },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: "ADMIN",
    },
  });

  if (!process.env.ADMIN_EMAIL) {
    await prisma.adminUser.upsert({
      where: { email: "admin@aft38-north.local" },
      update: { passwordHash, name: adminName },
      create: {
        email: "admin@aft38-north.local",
        name: adminName,
        passwordHash,
        role: "ADMIN",
      },
    });
  }

  // 2. Site Settings (National Level 35th, Chiang Mai)
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {
      brandTitle: DEFAULT_SITE_SETTING.brandTitle,
      brandSubtitle: DEFAULT_SITE_SETTING.brandSubtitle,
      brandLogoUrl: DEFAULT_SITE_SETTING.brandLogoUrl,
      heroLogoUrl: DEFAULT_SITE_SETTING.heroLogoUrl,
      heroTitle: DEFAULT_SITE_SETTING.heroTitle,
      heroSubtitle: DEFAULT_SITE_SETTING.heroSubtitle,
      motto: DEFAULT_SITE_SETTING.motto,
      hostName: DEFAULT_SITE_SETTING.hostName,
      dateRangeText: DEFAULT_SITE_SETTING.dateRangeText,
      mainVenue: DEFAULT_SITE_SETTING.mainVenue,
      openingVenue: DEFAULT_SITE_SETTING.openingVenue,
      statusBadge: DEFAULT_SITE_SETTING.statusBadge,
      isEventEnded: DEFAULT_SITE_SETTING.isEventEnded,
      tickerLabel: DEFAULT_SITE_SETTING.tickerLabel,
      tickerText: DEFAULT_SITE_SETTING.tickerText,
      tickerUrl: DEFAULT_SITE_SETTING.tickerUrl,
      promoEyebrow: DEFAULT_SITE_SETTING.promoEyebrow,
      promoTitle: DEFAULT_SITE_SETTING.promoTitle,
      promoChecklist: DEFAULT_SITE_SETTING.promoChecklist,
      promoOrderUrl: DEFAULT_SITE_SETTING.promoOrderUrl,
      contactOrg: DEFAULT_SITE_SETTING.contactOrg,
      contactPhone: DEFAULT_SITE_SETTING.contactPhone,
      contactEmail: DEFAULT_SITE_SETTING.contactEmail,
      contactAddress: DEFAULT_SITE_SETTING.contactAddress,
    },
    create: DEFAULT_SITE_SETTING,
  });

  // Clear child tables before reseeding idempotently
  await prisma.competition.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.news.deleteMany();
  await prisma.scheduleItem.deleteMany();
  await prisma.documentItem.deleteMany();
  await prisma.accommodation.deleteMany();
  await prisma.albumPhoto.deleteMany();
  await prisma.album.deleteMany();
  await prisma.coordinator.deleteMany();

  // 3 & 4. Venues & Competitions (Import from Excel if available)
  if (fs.existsSync(NATIONAL_EXCEL_PATH)) {
    const buf = fs.readFileSync(NATIONAL_EXCEL_PATH);
    const parsed = parseCompetitionExcel(buf);
    const venueIdByName = new Map<string, number>();

    for (const v of parsed.venues) {
      const created = await prisma.venue.create({
        data: {
          name: v.name,
          shortName: v.shortName,
          address: v.address,
          mapUrl: v.mapUrl,
          imageUrl: v.imageUrl,
          isOpeningVenue: false,
          description: v.description,
        },
      });
      venueIdByName.set(v.name, created.id);
    }

    await prisma.competition.createMany({
      data: parsed.competitions.map((c) => ({
        code: c.code,
        title: c.title,
        type: c.type,
        level: c.level,
        subjectGroup: c.subjectGroup,
        competitionDate: c.competitionDate,
        registrationTime: c.registrationTime,
        briefingTime: c.briefingTime,
        competitionTime: c.competitionTime,
        room: c.room,
        coordinatorName: c.coordinatorName,
        coordinatorPhone: c.coordinatorPhone,
        committeeChair: c.committeeChair,
        venueId: venueIdByName.get(c.venueName)!,
      })),
    });

    console.log(
      `Imported ${parsed.venues.length} venues & ${parsed.competitions.length} competitions from Excel.`
    );
  } else {
    const mainVenue = await prisma.venue.create({
      data: {
        name: "วิทยาลัยเทคนิคเชียงใหม่",
        shortName: "วท.เชียงใหม่",
        address: "ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
        mapUrl: "https://maps.google.com/?q=วิทยาลัยเทคนิคเชียงใหม่",
        imageUrl: "/images/venue-tech.svg",
        description: "สนามแข่งขันหลัก อวท. ระดับชาติ ครั้งที่ 35",
      },
    });
    await prisma.competition.create({
      data: {
        code: "PRO-01",
        title: "ทักษะงานฝึกฝีมือเชิงสร้างสรรค์",
        type: "PROFESSIONAL",
        level: "ปวช. (เดี่ยว)",
        subjectGroup: "ช่างอุตสาหกรรม",
        competitionDate: "8 - 12 ก.พ. 2570",
        registrationTime: "ตามกำหนดการสนาม",
        briefingTime: "ตามกำหนดการสนาม",
        competitionTime: "8 - 12 ก.พ. 2570",
        room: "แผนกวิชาเทคนิคพื้นฐาน อาคาร 8 ชั้น 1",
        coordinatorName: "นายคณิน ปงจันตา",
        coordinatorPhone: "085-0345941",
        committeeChair: "วท.พิจิตร",
        venueId: mainVenue.id,
      },
    });
  }

  // 5. News
  await prisma.news.createMany({
    data: [
      {
        title: "ประกาศตารางเจ้าภาพและสถานที่จัดการแข่งขันทักษะ อวท. ระดับชาติ ครั้งที่ 35",
        category: "ANNOUNCEMENT",
        excerpt:
          "แจ้งสถานศึกษาทั่วประเทศตรวจสอบสนามแข่งขัน ห้องสอบ เวลาลงทะเบียน และผู้ประสานงานครบทั้ง 75 ทักษะ ณ จังหวัดเชียงใหม่",
        content:
          "การประชุมวิชาการองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.) ระดับชาติ ครั้งที่ 35 ประจำปีการศึกษา 2569 กำหนดจัดขึ้นระหว่างวันที่ 8 - 12 กุมภาพันธ์ 2570 ณ จังหวัดเชียงใหม่ โดยสามารถตรวจสอบรายละเอียดสถานที่แข่งขัน ห้องปฏิบัติการ และเบอร์ติดต่อผู้ประสานงานประจำสนามได้ครบทั้ง 75 รายการในเมนูรายการแข่งขัน",
        coverImage: "/images/news-featured.svg",
        attachmentUrl: "/competitions",
        isFeatured: true,
        views: 428,
        publishedAt: new Date("2026-12-10T10:00:00+07:00"),
      },
      {
        title: "แจ้งช่องทางติดต่อผู้ประสานงานกลาง สอจ.เชียงใหม่",
        category: "ANNOUNCEMENT",
        excerpt:
          "สามารถติดต่อสอบถามข้อมูลสถานที่จัดงานและการประสานงานได้ที่ รองเสาวคนธ์ (065-464-9325) และ อ.อพิเชษฐ (084-809-2906)",
        content:
          "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่ (สอจ.เชียงใหม่) เปิดศูนย์ประสานงานต้อนรับคณะผู้บริหาร ครูผู้ควบคุม และนักเรียนนักศึกษาจากทั่วประเทศ สามารถติดต่อสอบถามรายละเอียดสนามแข่งขันหรือข้อมูลเพิ่มเติมผ่านหน้าติดต่อสอบถามได้ตลอดช่วงเตรียมการแข่งขัน",
        coverImage: "/images/news-1.svg",
        isFeatured: false,
        views: 215,
        publishedAt: new Date("2026-12-09T09:00:00+07:00"),
      },
      {
        title: "แนะนำที่พักและเส้นทางเดินทางสู่สนามแข่งขันจังหวัดเชียงใหม่",
        category: "NEWS",
        excerpt:
          "รวบรวมรายชื่อโรงแรม รีสอร์ท และที่พักใกล้สนามแข่งขันหลักในตัวเมืองเชียงใหม่ สารภี และช้างเผือก",
        content:
          "คณะทำงานฝ่ายสถานที่และที่พักได้รวบรวมข้อมูลที่พักแนะนำในเขตจังหวัดเชียงใหม่ ครอบคลุมบริเวณใกล้วิทยาลัยเทคนิคเชียงใหม่ วิทยาลัยอาชีวศึกษาเชียงใหม่ วิทยาลัยสารพัดช่างเชียงใหม่ วิทยาลัยเทคโนโลยีโปลิเทคนิคลานนา และวิทยาลัยเทคนิคสารภี",
        coverImage: "/images/news-2.svg",
        isFeatured: false,
        views: 312,
        publishedAt: new Date("2026-12-08T14:20:00+07:00"),
      },
      {
        title: "แนวปฏิบัติการเบิกค่าใช้จ่ายในการเดินทางมาร่วมแข่งขันระดับชาติ",
        category: "ANNOUNCEMENT",
        excerpt:
          "สรุปรายละเอียดหลักเกณฑ์และเอกสารประกอบการเบิกจ่ายสำหรับสถานศึกษาและคณะกรรมการตัดสิน",
        content:
          "สามารถศึกษารายละเอียดเอกสารประกอบการเบิกจ่ายค่าเบี้ยเลี้ยง ค่าเช่าที่พัก และค่าพาหนะได้ในหน้าข้อมูลเพิ่มเติม เมนูการเบิกค่าใช้จ่ายในการดำเนินงาน",
        coverImage: "/images/news-3.svg",
        isFeatured: false,
        views: 167,
        publishedAt: new Date("2026-12-05T10:00:00+07:00"),
      },
      {
        title: "ระบบหลังบ้านรองรับการนำเข้าตารางแข่งขันจากไฟล์ Excel แล้ว",
        category: "NEWS",
        excerpt:
          "ผู้ดูแลระบบสามารถอัปโหลดไฟล์ Excel (.xlsx) เพื่ออัปเดตสนามแข่งขัน รายการทักษะ และผู้ประสานงานได้ทันที",
        content:
          "ระบบจัดการข้อมูล (Admin) รองรับการแก้ไขข้อมูลทุกหมวด รวมถึงฟังก์ชันนำเข้าและส่งออกข้อมูลจากไฟล์ Excel เพื่อให้การปรับปรุงตารางเวลาและห้องสอบทำได้อย่างรวดเร็วและแม่นยำ",
        coverImage: "/images/news-4.svg",
        isFeatured: false,
        views: 198,
        publishedAt: new Date("2026-12-12T17:30:00+07:00"),
      },
    ],
  });

  // 6. Schedule Items (8 - 12 ก.พ. 2570)
  await prisma.scheduleItem.createMany({
    data: [
      {
        dayIndex: 1,
        dayLabel: "วันที่ 1 · 8 ก.พ.",
        dateText: "จันทร์ 8 ก.พ. 2570",
        timeRange: "08:00 - 16:30 น.",
        title: "ลงทะเบียนรายงานตัวและประชุมชี้แจงกติกาคณะกรรมการ/ผู้เข้าแข่งขัน",
        category: "ACTIVITY",
        venueName: "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่ / สนามแข่งขันแต่ละสาขา",
        room: "จุดรายงานตัวประจำสาขา",
        isHighlight: true,
        sortOrder: 1,
      },
      {
        dayIndex: 1,
        dayLabel: "วันที่ 1 · 8 ก.พ.",
        dateText: "จันทร์ 8 ก.พ. 2570",
        timeRange: "13:00 - 16:30 น.",
        title: "เริ่มการแข่งขันทักษะบางสาขาและเตรียมความพร้อมเครื่องมืออุปกรณ์",
        category: "COMPETITION",
        venueName: "วท.สารภี / วอศ.เชียงใหม่ / โปลิเทคนิคลานนา",
        room: "ตามตารางแต่ละทักษะ",
        isHighlight: false,
        sortOrder: 2,
      },
      {
        dayIndex: 2,
        dayLabel: "วันที่ 2 · 9 ก.พ.",
        dateText: "อังคาร 9 ก.พ. 2570",
        timeRange: "08:00 - 17:00 น.",
        title: "การแข่งขันทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะระยะสั้น (วันหลัก 1)",
        category: "COMPETITION",
        venueName: "ทุกสนามแข่งขัน จ.เชียงใหม่ และ วท.นครลำปาง",
        room: "ตามตารางห้องสอบ",
        isHighlight: true,
        sortOrder: 1,
      },
      {
        dayIndex: 3,
        dayLabel: "วันที่ 3 · 10 ก.พ.",
        dateText: "พุธ 10 ก.พ. 2570",
        timeRange: "08:00 - 17:00 น.",
        title: "การแข่งขันทักษะวิชาชีพและทักษะต่อเนื่อง (วันหลัก 2)",
        category: "COMPETITION",
        venueName: "วท.เชียงใหม่ / วอศ.เชียงใหม่ / วสช.เชียงใหม่ / โปลิเทคนิคลานนา",
        room: "ตามตารางห้องสอบ",
        isHighlight: true,
        sortOrder: 1,
      },
      {
        dayIndex: 4,
        dayLabel: "วันที่ 4 · 11 ก.พ.",
        dateText: "พฤหัสบดี 11 ก.พ. 2570",
        timeRange: "08:30 - 16:30 น.",
        title: "การแข่งขันรอบชิงชนะเลิศและสรุปผลการตัดสินระดับชาติ",
        category: "COMPETITION",
        venueName: "ทุกสนามแข่งขัน จ.เชียงใหม่",
        room: "ตามตารางห้องสอบ",
        isHighlight: false,
        sortOrder: 1,
      },
      {
        dayIndex: 5,
        dayLabel: "วันที่ 5 · 12 ก.พ.",
        dateText: "ศุกร์ 12 ก.พ. 2570",
        timeRange: "09:00 - 16:30 น.",
        title: "พิธีปิด มอบรางวัลเชิดชูเกียรติ และสรุปผลการแข่งขัน อวท. ระดับชาติ ครั้งที่ 35",
        category: "CEREMONY",
        venueName: "จังหวัดเชียงใหม่",
        room: "เวทีกลางพิธีการ",
        isHighlight: true,
        sortOrder: 1,
      },
    ],
  });

  // 7. Documents
  await prisma.documentItem.createMany({
    data: [
      {
        title: "ตารางเจ้าภาพสถานที่จัดการแข่งขันทักษะ อวท. ระดับชาติ ครั้งที่ 35 (75 รายการ)",
        description:
          "ข้อมูลสนามแข่งขัน ห้องสอบ เวลาลงทะเบียน ประชุม และเบอร์ผู้ประสานงานครบทั้ง 75 ทักษะ",
        category: "OFFICIAL",
        fileType: "XLSX",
        fileSize: "99 KB",
        fileUrl: "/competitions",
        isFeatured: true,
        downloads: 189,
      },
      {
        title: "สูจิบัตรการประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35 จังหวัดเชียงใหม่",
        description:
          "รวบรวมกำหนดการ แผนผังสนามแข่งขัน รายชื่อคณะกรรมการ และข้อมูลเจ้าภาพจังหวัดเชียงใหม่",
        category: "SOUVENIR",
        fileType: "PDF",
        fileSize: "4.8 MB",
        fileUrl: "/info/about",
        isFeatured: true,
        downloads: 145,
      },
      {
        title: "ทำเนียบที่พักแนะนำจังหวัดเชียงใหม่ ใกล้สนามแข่งขัน",
        description:
          "เอกสารแนะนำโรงแรม รีสอร์ท และที่พักใกล้สนามแข่งขันในเขตตัวเมืองและสารภี",
        category: "GUIDE",
        fileType: "PDF",
        fileSize: "2.5 MB",
        fileUrl: "/accommodation",
        isFeatured: false,
        downloads: 115,
      },
      {
        title: "หลักเกณฑ์การเบิกค่าใช้จ่ายในการเดินทางและดำเนินงาน",
        description: "แนวปฏิบัติการเบิกค่าใช้จ่ายสำหรับสถานศึกษาและคณะกรรมการ",
        category: "OFFICIAL",
        fileType: "PDF",
        fileSize: "1.2 MB",
        fileUrl: "/info/expense-guide",
        isFeatured: false,
        downloads: 64,
      },
    ],
  });

  // 8. Accommodations (Chiang Mai areas)
  await prisma.accommodation.createMany({
    data: [
      {
        name: "โรงแรมเชียงใหม่ภูคำ",
        type: "HOTEL",
        area: "ในเมือง",
        address: "ถ.ห้วยแก้ว ต.สุเทพ อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 950,
        maxPrice: 1800,
        phone: "053-211-026",
        mapUrl: "https://maps.google.com/?q=โรงแรมเชียงใหม่ภูคำ",
        distanceNote: "ใกล้ วสช.เชียงใหม่ และ วท.เชียงใหม่",
      },
      {
        name: "โรงแรมเมอร์เคียว เชียงใหม่",
        type: "HOTEL",
        area: "ช้างเผือก",
        address: "ถ.ช้างเผือก ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 1100,
        maxPrice: 2200,
        phone: "053-225-500",
        mapUrl: "https://maps.google.com/?q=โรงแรมเมอร์เคียว+เชียงใหม่",
        distanceNote: "ใกล้ วท.เชียงใหม่ เพียง 1.2 กม.",
      },
      {
        name: "โรงแรมไอคอน พาร์ค เชียงใหม่",
        type: "HOTEL",
        area: "ในเมือง",
        address: "ถ.มณีนพรัตน์ ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 900,
        maxPrice: 1600,
        phone: "053-289-777",
        mapUrl: "https://maps.google.com/?q=ไอคอน+พาร์ค+เชียงใหม่",
        distanceNote: "ใกล้ วท.เชียงใหม่ และ รร.หอพระ เดินทางสะดวก",
      },
      {
        name: "บีทู สันติธรรม บูติค แอนด์ บัดเจ็ต",
        type: "HOTEL",
        area: "ช้างเผือก",
        address: "ต.ช้างเผือก อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 550,
        maxPrice: 850,
        phone: "053-404-222",
        mapUrl: "https://maps.google.com/?q=บีทู+สันติธรรม+เชียงใหม่",
        distanceNote: "ใกล้วิทยาลัยเทคโนโลยีโปลิเทคนิคลานนา 2 กม.",
      },
      {
        name: "โรงแรมคุ้มภูคำ",
        type: "RESORT",
        area: "ห้วยแก้ว",
        address: "ถ.คลองชลประทาน ต.ช้างเผือก อ.เมืองเชียงใหม่",
        minPrice: 850,
        maxPrice: 1500,
        phone: "053-400-450",
        mapUrl: "https://maps.google.com/?q=โรงแรมคุ้มภูคำ+เชียงใหม่",
        distanceNote: "ใกล้วิทยาลัยสารพัดช่างเชียงใหม่ 1.5 กม.",
      },
      {
        name: "สารภี การ์เด้น รีสอร์ท",
        type: "RESORT",
        area: "สารภี",
        address: "อ.สารภี จ.เชียงใหม่",
        minPrice: 500,
        maxPrice: 900,
        phone: "081-885-4411",
        mapUrl: "https://maps.google.com/?q=อำเภอสารภี+เชียงใหม่",
        distanceNote: "ใกล้ วิทยาลัยเทคนิคสารภี 2.5 กม.",
      },
      {
        name: "บ้านเวียงแก้ว เกสต์เฮาส์",
        type: "HOMESTAY",
        area: "ในเมือง",
        address: "ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 450,
        maxPrice: 750,
        phone: "089-632-8877",
        mapUrl: "https://maps.google.com/?q=วัดพระสิงห์+เชียงใหม่",
        distanceNote: "ใกล้ วอศ.เชียงใหม่ 500 เมตร",
      },
      {
        name: "เดอะ พาร์ค โฮเทล เชียงใหม่",
        type: "HOTEL",
        area: "ช้างคลาน",
        address: "ถ.ช้างคลาน อ.เมืองเชียงใหม่ จ.เชียงใหม่",
        minPrice: 800,
        maxPrice: 1400,
        phone: "053-280-888",
        mapUrl: "https://maps.google.com/?q=ช้างคลาน+เชียงใหม่",
        distanceNote: "รองรับคณะเดินทางขนาดใหญ่ มีที่จอดรถบัส",
      },
    ],
  });

  // 9. Albums & Photos
  const album1 = await prisma.album.create({
    data: {
      title: "อัตลักษณ์และของที่ระลึก อวท. ระดับชาติ ครั้งที่ 35",
      category: "โลโก้ & ประชาสัมพันธ์",
      eventDate: "ก.พ. 2570",
      coverUrl: "/images/gallery-1.svg",
      photos: {
        create: [
          { title: "ตราสัญลักษณ์งานระดับชาติ ครั้งที่ 35", imageUrl: "/images/gallery-1.svg", sortOrder: 1 },
          { title: "แบบเสื้อโปโลที่ระลึก", imageUrl: "/images/promo-skillwear.svg", sortOrder: 2 },
          { title: "ปกเอกสารแนะนำจังหวัดเชียงใหม่", imageUrl: "/images/hotels-cover.svg", sortOrder: 3 },
          { title: "ป้ายต้อนรับสู่จังหวัดเชียงใหม่", imageUrl: "/images/gallery-2.svg", sortOrder: 4 },
        ],
      },
    },
  });

  await prisma.album.create({
    data: {
      title: "สนามแข่งขันหลักจังหวัดเชียงใหม่",
      category: "สนามแข่งขัน",
      eventDate: "ก.พ. 2570",
      coverUrl: "/images/opening-venue.svg",
      photos: {
        create: [
          { title: "เจ้าภาพจังหวัดเชียงใหม่", imageUrl: "/images/opening-venue.svg", sortOrder: 1 },
          { title: "สนามแข่งขันกลุ่มช่างอุตสาหกรรมและไอที", imageUrl: "/images/venue-tech.svg", sortOrder: 2 },
          { title: "สนามแข่งขันบริหารธุรกิจ คหกรรม และศิลปกรรม", imageUrl: "/images/venue-voc.svg", sortOrder: 3 },
        ],
      },
    },
  });

  console.log("Created gallery album id:", album1.id);

  // 10. Coordinators (from Excel Row 4)
  await prisma.coordinator.createMany({
    data: [
      {
        name: "รองเสาวคนธ์",
        role: "ผู้ประสานงาน สอจ.เชียงใหม่",
        affiliation: "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
        phone: "065-464-9325",
        sortOrder: 1,
      },
      {
        name: "อ.อพิเชษฐ",
        role: "ผู้ประสานงาน สอจ.เชียงใหม่",
        affiliation: "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
        phone: "084-809-2906",
        sortOrder: 2,
      },
      {
        name: "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
        role: "ผู้ดูแลเว็บไซต์และประชาสัมพันธ์",
        affiliation: "สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่",
        phone: "053-217-708",
        sortOrder: 3,
      },
    ],
  });

  // 11. CMS Info Pages
  const infoPages = [
    {
      slug: "about",
      title: "เกี่ยวกับการจัดงาน",
      subtitle: "การประชุมวิชาการองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.) ระดับชาติ ครั้งที่ 35",
      content: `อาชีวศึกษาจังหวัดเชียงใหม่ ได้รับเกียรติเป็นเจ้าภาพจัดการประชุมวิชาการ อวท. ระดับชาติ ครั้งที่ 35 ประจำปีการศึกษา 2569 ระหว่างวันที่ 8 - 12 กุมภาพันธ์ 2570 ณ จังหวัดเชียงใหม่ เพื่อส่งเสริมให้นักเรียนนักศึกษาอาชีวศึกษาทั่วประเทศได้แสดงศักยภาพด้านทักษะวิชาชีพ ทักษะพื้นฐาน และทักษะวิชาชีพระยะสั้น

คำขวัญประจำงาน: “วิศวกรอาชีวะ สร้างสรรค์นวัตกรรม สืบสานภูมิปัญญา สู่สากล”

ขอบเขตการแข่งขันครอบคลุม 75 รายการ (ทักษะวิชาชีพ 62 รายการ, ทักษะระยะสั้น 4 รายการ และทักษะพื้นฐาน 9 รายการ) ในสนามแข่งขันหลัก ได้แก่ วิทยาลัยเทคนิคเชียงใหม่, วิทยาลัยอาชีวศึกษาเชียงใหม่, วิทยาลัยสารพัดช่างเชียงใหม่, วิทยาลัยเทคนิคสารภี, วิทยาลัยเทคโนโลยีโปลิเทคนิคลานนา เชียงใหม่, วิทยาลัยเทคโนโลยีพาณิชยการลานนา เชียงใหม่, โรงเรียนหอพระ และวิทยาลัยเทคนิคนครลำปาง`,
    },
    {
      slug: "souvenir-shirt",
      title: "เสื้อและเข็มที่ระลึก",
      subtitle: "เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 และสินค้าที่ระลึก",
      content: `เสื้อกิจกรรมและสินค้าที่ระลึก อวท. ระดับชาติ ครั้งที่ 35 เปิดให้เลือกชมแบบและสั่งจองผ่านร้านค้าออนไลน์ CMTC Shop ได้โดยตรง

สินค้าแนะนำ:
- เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 (รหัส POLO-CMTC-87)
- เนื้อผ้า Dry Tech / CoolPlus ระบายอากาศได้ดี ปักตราสัญลักษณ์ อวท. ระดับชาติ
- ขนาด S - 6XL (รอบอก 38" - 54") ราคา ฿280 - ฿300
- ดูสินค้าเพิ่มเติม (เสื้อโปโลนักศึกษา และเสื้อแจ็คเก็ต) และสั่งจองได้ที่ https://shop.cmtc.ac.th/`,
    },
    {
      slug: "expense-guide",
      title: "การเบิกค่าใช้จ่ายในการดำเนินงาน",
      subtitle: "แนวปฏิบัติสำหรับสถานศึกษา คณะกรรมการตัดสิน และผู้ควบคุมทีม",
      content: `1. ค่าเบี้ยเลี้ยงและค่าเช่าที่พักของคณะผู้บริหาร ครูผู้ควบคุม และนักเรียนนักศึกษา ให้เบิกจ่ายจากต้นสังกัดตามระเบียบกระทรวงการคลังว่าด้วยค่าใช้จ่ายในการเดินทางไปราชการ

2. เอกสารประกอบการเบิกจ่าย:
- คำสั่งแต่งตั้งคณะกรรมการ / หนังสืออนุญาตเดินทางไปราชการ
- ตารางกำหนดการแข่งขันและคำสั่งแต่งตั้งกรรมการตัดสิน (ดาวน์โหลดได้ในหน้าเอกสาร)
- ใบเสร็จรับเงินค่าที่พัก (กรุณาระบุชื่อผู้เข้าพักและเลขประจำตัวผู้เสียภาษีให้ครบถ้วน)

สอบถามศูนย์ประสานงาน สอจ.เชียงใหม่ โทร. 065-464-9325 / 084-809-2906`,
    },
    {
      slug: "travel",
      title: "การเดินทางมาจังหวัดเชียงใหม่",
      subtitle: "เส้นทางคมนาคมทางรถยนต์ รถโดยสาร รถไฟ และเครื่องบิน",
      content: `จังหวัดเชียงใหม่มีระบบคมนาคมที่สะดวกครบทุกช่องทาง:

1. รถยนต์ส่วนตัว / รถบัสสถานศึกษา: ใช้ทางหลวงหมายเลข 11 (ลำปาง - ลำพูน - เชียงใหม่) หรือทางหลวงหมายเลข 107 / 118 จากจังหวัดใกล้เคียง
2. รถโดยสารประจำทาง: ลงที่สถานีขนส่งผู้โดยสารจังหวัดเชียงใหม่ แห่งที่ 2 และ 3 (อาเขต)
3. รถไฟ: ลงที่สถานีรถไฟเชียงใหม่ แล้วต่อรถโดยสารเข้าสู่สนามแข่งขันในเขตตัวเมือง
4. เครื่องบิน: ท่าอากาศยานนานาชาติเชียงใหม่ (CNX) ห่างจากตัวเมืองและสนามแข่งขันหลักเพียง 10-15 นาที`,
    },
    {
      slug: "tourism",
      title: "ท่องเที่ยวและของดีเมืองเชียงใหม่",
      subtitle: "แนะนำสถานที่สำคัญทางประวัติศาสตร์ วัฒนธรรม และของฝากขึ้นชื่อ",
      content: `ระหว่างเข้าร่วมการแข่งขัน ขอเชิญคณะครูและนักศึกษาเยี่ยมชมแหล่งท่องเที่ยวสำคัญของจังหวัดเชียงใหม่:

- วัดพระธาตุดอยสุเทพราชวรวิหาร: ปูชนียสถานคู่บ้านคู่เมืองเชียงใหม่
- วัดเจดีย์หลวงวรวิหาร & วัดพระสิงห์วรมหาวิหาร: มรดกสถาปัตยกรรมล้านนาใจกลางคูเมือง
- ถนนคนเดินท่าแพ / ย่านนิมมานเหมินท์: แหล่งรวมงานหัตถกรรม อาหารพื้นเมือง และร้านกาแฟ
- ศูนย์หัตถกรรมร่มบ่อสร้าง อ.สันกำแพง และเครื่องเงินวัวลาย`,
    },
  ];

  for (const page of infoPages) {
    await prisma.infoPage.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        subtitle: page.subtitle,
        content: page.content,
      },
      create: page,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
