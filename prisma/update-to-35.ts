import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function replace39To35(text: string): string {
  return text
    .replace(/ครั้งที่\s*39/g, "ครั้งที่ 35")
    .replace(/ระดับชาติ\s*39/g, "ระดับชาติ 35")
    .replace(/โทนสีน้ำเงิน-ทอง/g, "โทนสีน้ำเงิน-ฟ้า")
    .replace(/เข็มกลัดที่ระลึกชุบทอง/g, "เข็มกลัดที่ระลึก");
}

async function main() {
  console.log("Updating existing database records from 39 to 35 (non-destructive)...");

  const site = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  if (site) {
    await prisma.siteSetting.update({
      where: { id: 1 },
      data: {
        brandTitle: replace39To35(site.brandTitle),
        heroTitle: replace39To35(site.heroTitle),
        tickerText: replace39To35(site.tickerText),
        promoTitle: replace39To35(site.promoTitle),
        promoChecklist: site.promoChecklist.map(replace39To35),
      },
    });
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
    }
  }

  const venueRows = await prisma.venue.findMany();
  for (const venue of venueRows) {
    const name = replace39To35(venue.name);
    const description = venue.description ? replace39To35(venue.description) : venue.description;
    if (name !== venue.name || description !== venue.description) {
      await prisma.venue.update({
        where: { id: venue.id },
        data: { name, description },
      });
    }
  }

  const pageRows = await prisma.infoPage.findMany();
  for (const page of pageRows) {
    const title = replace39To35(page.title);
    const subtitle = replace39To35(page.subtitle);
    const content = replace39To35(page.content);
    if (title !== page.title || subtitle !== page.subtitle || content !== page.content) {
      await prisma.infoPage.update({
        where: { id: page.id },
        data: { title, subtitle, content },
      });
    }
  }

  console.log("Database text update completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
