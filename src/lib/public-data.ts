import { unstable_cache } from "next/cache";
import { ensureMigrated35 } from "./migrate-35";
import { prisma } from "./prisma";

const fetchHomeDataCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    const [
      news,
      highlights,
      documents,
      venues,
      competitions,
      accommodations,
      photos,
    ] = await Promise.all([
      prisma.news.findMany({
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 5,
      }),
      prisma.scheduleItem.findMany({
        where: { isHighlight: true },
        orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }],
        take: 4,
      }),
      prisma.documentItem.findMany({
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 4,
      }),
      prisma.venue.findMany({
        include: { _count: { select: { competitions: true } } },
        orderBy: { id: "asc" },
      }),
      prisma.competition.findMany({ select: { type: true } }),
      prisma.accommodation.findMany({
        select: { area: true, minPrice: true },
      }),
      prisma.albumPhoto.findMany({
        orderBy: { sortOrder: "asc" },
        take: 9,
      }),
    ]);

    return {
      news,
      highlights,
      documents,
      venues,
      competitions,
      accommodations,
      photos,
      dbOnline: true,
    };
  },
  ["home-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getHomeDataCached() {
  try {
    return await fetchHomeDataCached();
  } catch {
    return {
      news: [],
      highlights: [],
      documents: [],
      venues: [],
      competitions: [],
      accommodations: [],
      photos: [],
      dbOnline: false,
    };
  }
}

const fetchCompetitionsDataCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    const [competitions, venues] = await Promise.all([
      prisma.competition.findMany({
        include: {
          venue: {
            select: { id: true, name: true, shortName: true, mapUrl: true },
          },
        },
        orderBy: { code: "asc" },
      }),
      prisma.venue.findMany({
        select: { id: true, name: true, shortName: true },
        orderBy: { id: "asc" },
      }),
    ]);
    return { competitions, venues };
  },
  ["competitions-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getCompetitionsDataCached() {
  try {
    return await fetchCompetitionsDataCached();
  } catch {
    return { competitions: [], venues: [] };
  }
}

const fetchVenuesDataCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    return prisma.venue.findMany({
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
    });
  },
  ["venues-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getVenuesDataCached() {
  try {
    return await fetchVenuesDataCached();
  } catch {
    return [];
  }
}

const fetchScheduleDataCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    return prisma.scheduleItem.findMany({
      orderBy: [{ dayIndex: "asc" }, { sortOrder: "asc" }],
    });
  },
  ["schedule-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getScheduleDataCached() {
  try {
    return await fetchScheduleDataCached();
  } catch {
    return [];
  }
}

const fetchAccommodationDataCached = unstable_cache(
  async () => {
    return prisma.accommodation.findMany({
      orderBy: [{ area: "asc" }, { minPrice: "asc" }],
    });
  },
  ["accommodation-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getAccommodationDataCached() {
  try {
    return await fetchAccommodationDataCached();
  } catch {
    return [];
  }
}

const fetchGalleryAlbumsCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    return prisma.album.findMany({
      include: { _count: { select: { photos: true } } },
      orderBy: { id: "asc" },
    });
  },
  ["gallery-albums-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getGalleryAlbumsCached() {
  try {
    return await fetchGalleryAlbumsCached();
  } catch {
    return [];
  }
}

const fetchContactDataCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    const [coordinators, competitions] = await Promise.all([
      prisma.coordinator.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.competition.findMany({
        include: { venue: { select: { name: true } } },
        orderBy: { code: "asc" },
      }),
    ]);
    return { coordinators, competitions };
  },
  ["contact-data-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getContactDataCached() {
  try {
    return await fetchContactDataCached();
  } catch {
    return { coordinators: [], competitions: [] };
  }
}

const fetchAllNewsCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    return prisma.news.findMany({
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });
  },
  ["all-news-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getAllNewsCached() {
  try {
    return await fetchAllNewsCached();
  } catch {
    return [];
  }
}

const fetchAllDocumentsCached = unstable_cache(
  async () => {
    await ensureMigrated35(prisma);
    return prisma.documentItem.findMany({
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    });
  },
  ["all-documents-v35"],
  { revalidate: 300, tags: ["site-data"] }
);

export async function getAllDocumentsCached() {
  try {
    return await fetchAllDocumentsCached();
  } catch {
    return [];
  }
}
