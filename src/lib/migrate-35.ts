import type { PrismaClient } from "@prisma/client";

export function replace39To35(text: string): string {
  return text
    .replace(/ครั้งที่\s*39/g, "ครั้งที่ 35")
    .replace(/ระดับชาติ\s*39/g, "ระดับชาติ 35")
    .replace(/โทนสีน้ำเงิน-ทอง/g, "โทนสีน้ำเงิน-ฟ้า")
    .replace(/เข็มกลัดที่ระลึกชุบทอง/g, "เข็มกลัดที่ระลึก");
}

const HAS_39_RE = /ครั้งที่\s*39|ระดับชาติ\s*39/;

const DEFAULT_SHOP_URL = "https://shop.cmtc.ac.th/";
const DEFAULT_SHOP_CHECKLIST = [
  "เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 (รหัส POLO-CMTC-87) ราคา ฿280 - ฿300",
  "เนื้อผ้า Dry Tech / CoolPlus ระบายอากาศดี ปักตรา อวท. ระดับชาติ ครบไซส์ S - 6XL (รอบอก 38\" - 54\")",
  "ดูแบบสินค้าเพิ่มเติม (เช่น เสื้อโปโลนักศึกษา และเสื้อแจ็คเก็ต) และสั่งจองออนไลน์ได้ที่ CMTC Shop",
];
const DEFAULT_SOUVENIR_PAGE_CONTENT = `เสื้อกิจกรรมและสินค้าที่ระลึก อวท. ระดับชาติ ครั้งที่ 35 ของวิทยาลัยเทคนิคเชียงใหม่ เปิดให้เลือกชมแบบและสั่งจองผ่านร้านค้าออนไลน์ของวิทยาลัยโดยตรง

สินค้าแนะนำ:
- เสื้อโปโลผู้บริหารและครูที่ปรึกษา อวท#35 (รหัส POLO-CMTC-87)
- เนื้อผ้า Dry Tech / CoolPlus ระบายอากาศได้ดี ปักตราสัญลักษณ์ อวท. ระดับชาติ
- ขนาด S - 6XL (รอบอก 38" - 54") ราคา ฿280 - ฿300
- ดูสินค้าเพิ่มเติม (เสื้อโปโลนักศึกษา และเสื้อแจ็คเก็ต) และสั่งจองได้ที่ https://shop.cmtc.ac.th/`;

export async function migrateDatabase39To35(prisma: PrismaClient) {
  let updatedCount = 0;

  const site = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  if (site) {
    const brandTitle = replace39To35(site.brandTitle);
    const heroTitle = replace39To35(site.heroTitle);
    const tickerText = replace39To35(site.tickerText);
    const promoTitle = replace39To35(site.promoTitle);
    const shouldUpdateShopPromo =
      site.promoOrderUrl === "/info/souvenir-shirt" ||
      site.promoChecklist.some((line) => line.includes("XS - 4XL"));
    const promoChecklist = shouldUpdateShopPromo
      ? DEFAULT_SHOP_CHECKLIST
      : site.promoChecklist.map(replace39To35);
    const promoOrderUrl = shouldUpdateShopPromo
      ? DEFAULT_SHOP_URL
      : site.promoOrderUrl;
    const brandLogoUrl =
      site.brandLogoUrl === "/images/event-logo.svg" ||
      site.brandLogoUrl === "/images/aft35-logo.jpg"
        ? "/images/aft35-logo.png"
        : site.brandLogoUrl;
    const heroLogoUrl =
      site.heroLogoUrl === "/images/event-logo.svg" ||
      site.heroLogoUrl === "/images/aft35-logo.jpg"
        ? "/images/aft35-logo.png"
        : site.heroLogoUrl;

    if (
      brandTitle !== site.brandTitle ||
      heroTitle !== site.heroTitle ||
      tickerText !== site.tickerText ||
      promoTitle !== site.promoTitle ||
      promoOrderUrl !== site.promoOrderUrl ||
      brandLogoUrl !== site.brandLogoUrl ||
      heroLogoUrl !== site.heroLogoUrl ||
      promoChecklist.length !== site.promoChecklist.length ||
      promoChecklist.some((line, idx) => line !== site.promoChecklist[idx])
    ) {
      await prisma.siteSetting.update({
        where: { id: 1 },
        data: {
          brandTitle,
          heroTitle,
          tickerText,
          promoTitle,
          promoChecklist,
          promoOrderUrl,
          brandLogoUrl,
          heroLogoUrl,
        },
      });
      updatedCount += 1;
    }
  }

  const newsRows = await prisma.news.findMany();
  for (const n of newsRows) {
    const title = replace39To35(n.title);
    const excerpt = replace39To35(n.excerpt);
    const content = replace39To35(n.content);
    if (title !== n.title || excerpt !== n.excerpt || content !== n.content) {
      await prisma.news.update({
        where: { id: n.id },
        data: { title, excerpt, content },
      });
      updatedCount += 1;
    }
  }

  const scheduleRows = await prisma.scheduleItem.findMany();
  for (const item of scheduleRows) {
    const title = replace39To35(item.title);
    if (title !== item.title) {
      await prisma.scheduleItem.update({
        where: { id: item.id },
        data: { title },
      });
      updatedCount += 1;
    }
  }

  const docRows = await prisma.documentItem.findMany();
  for (const doc of docRows) {
    const title = replace39To35(doc.title);
    const description = replace39To35(doc.description);
    if (title !== doc.title || description !== doc.description) {
      await prisma.documentItem.update({
        where: { id: doc.id },
        data: { title, description },
      });
      updatedCount += 1;
    }
  }

  const albumRows = await prisma.album.findMany();
  for (const album of albumRows) {
    const title = replace39To35(album.title);
    if (title !== album.title) {
      await prisma.album.update({
        where: { id: album.id },
        data: { title },
      });
      updatedCount += 1;
    }
  }

  const photoRows = await prisma.albumPhoto.findMany();
  for (const photo of photoRows) {
    const title = replace39To35(photo.title);
    if (title !== photo.title) {
      await prisma.albumPhoto.update({
        where: { id: photo.id },
        data: { title },
      });
      updatedCount += 1;
    }
  }

  const venueRows = await prisma.venue.findMany();
  for (const venue of venueRows) {
    const name = replace39To35(venue.name);
    const description = venue.description
      ? replace39To35(venue.description)
      : venue.description;
    if (name !== venue.name || description !== venue.description) {
      await prisma.venue.update({
        where: { id: venue.id },
        data: { name, description },
      });
      updatedCount += 1;
    }
  }

  const pageRows = await prisma.infoPage.findMany();
  for (const page of pageRows) {
    const title = replace39To35(page.title);
    const subtitle = replace39To35(page.subtitle);
    const content =
      page.slug === "souvenir-shirt" &&
      (!page.content.includes("shop.cmtc.ac.th") || page.content.includes("XS - 4XL"))
        ? DEFAULT_SOUVENIR_PAGE_CONTENT
        : replace39To35(page.content);
    if (
      title !== page.title ||
      subtitle !== page.subtitle ||
      content !== page.content
    ) {
      await prisma.infoPage.update({
        where: { id: page.id },
        data: { title, subtitle, content },
      });
      updatedCount += 1;
    }
  }

  return updatedCount;
}

let migratedDone = false;
let migrationInFlight: Promise<void> | null = null;

export async function ensureMigrated35(prisma: PrismaClient): Promise<void> {
  if (migratedDone) return;
  if (!migrationInFlight) {
    migrationInFlight = (async () => {
      try {
        const site = await prisma.siteSetting.findUnique({ where: { id: 1 } });
        if (
          site &&
          (HAS_39_RE.test(
            `${site.brandTitle} ${site.heroTitle} ${site.tickerText} ${site.promoTitle}`
          ) ||
            site.brandLogoUrl === "/images/event-logo.svg" ||
            site.brandLogoUrl === "/images/aft35-logo.jpg" ||
            site.heroLogoUrl === "/images/event-logo.svg" ||
            site.heroLogoUrl === "/images/aft35-logo.jpg" ||
            site.promoOrderUrl === "/info/souvenir-shirt")
        ) {
          await migrateDatabase39To35(prisma);
        }
        migratedDone = true;
      } catch {
        // Ignore when DB is offline during local build/dev
      } finally {
        migrationInFlight = null;
      }
    })();
  }
  await migrationInFlight;
}
