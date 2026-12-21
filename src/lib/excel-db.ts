import { revalidatePath, revalidateTag } from "next/cache";
import type { ParsedExcelResult } from "./excel-importer";
import { prisma } from "./prisma";

export interface ImportOptions {
  mode: "replace" | "upsert";
  updateSiteSettings: boolean;
}

export async function importParsedExcelToDb(
  parsed: ParsedExcelResult,
  options: ImportOptions
) {
  if (parsed.competitions.length === 0) {
    throw new Error("ไม่พบรายการแข่งขันสำหรับนำเข้า");
  }

  const result = await prisma.$transaction(async (tx) => {
    const venueIdByName = new Map<string, number>();

    if (options.mode === "replace") {
      await tx.competition.deleteMany();
      await tx.venue.deleteMany();

      for (const v of parsed.venues) {
        const created = await tx.venue.create({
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
    } else {
      const existingVenues = await tx.venue.findMany();
      for (const ev of existingVenues) {
        venueIdByName.set(ev.name, ev.id);
      }
      for (const v of parsed.venues) {
        if (!venueIdByName.has(v.name)) {
          const created = await tx.venue.create({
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
      }
    }

    let createdCount = 0;
    let updatedCount = 0;

    if (options.mode === "replace") {
      await tx.competition.createMany({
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
      createdCount = parsed.competitions.length;
    } else {
      for (const c of parsed.competitions) {
        const venueId = venueIdByName.get(c.venueName)!;
        const existing = await tx.competition.findUnique({
          where: { code: c.code },
          select: { id: true },
        });
        if (existing) {
          await tx.competition.update({
            where: { code: c.code },
            data: {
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
              venueId,
            },
          });
          updatedCount += 1;
        } else {
          await tx.competition.create({
            data: {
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
              venueId,
            },
          });
          createdCount += 1;
        }
      }
    }

    if (options.updateSiteSettings && (parsed.meta.eventTitle || parsed.meta.dateRangeText)) {
      const updateData: Record<string, string> = {};
      if (parsed.meta.eventTitle) {
        updateData.heroTitle = parsed.meta.eventTitle;
      }
      if (parsed.meta.dateRangeText) {
        updateData.dateRangeText = parsed.meta.dateRangeText;
      }
      if (parsed.meta.province) {
        updateData.mainVenue = parsed.meta.province;
      }
      if (Object.keys(updateData).length > 0) {
        await tx.siteSetting.updateMany({
          where: { id: 1 },
          data: updateData,
        });
      }
    }

    return {
      venuesCount: venueIdByName.size,
      competitionsCount: parsed.competitions.length,
      createdCount,
      updatedCount,
    };
  });

  try {
    revalidateTag("site-data");
    revalidatePath("/");
    revalidatePath("/competitions");
    revalidatePath("/venues");
    revalidatePath("/admin");
    revalidatePath("/admin/competitions");
    revalidatePath("/admin/venues");
    revalidatePath("/admin/pages");
  } catch {
    // Allow calling from CLI seed scripts outside Next.js request lifecycle
  }

  return result;
}
