import crypto from "crypto";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DEFAULT_SITE_SETTING } from "@/lib/default-settings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ONLINE_TTL_MS = 60_000;
const VISITOR_ID_COOKIE = "aft35_vid";
const VISITOR_DAY_COOKIE = "aft35_vday";

const globalForVisitors = globalThis as unknown as {
  onlineVisitors?: Map<string, number>;
};

function getOnlineMap(): Map<string, number> {
  if (!globalForVisitors.onlineVisitors) {
    globalForVisitors.onlineVisitors = new Map<string, number>();
  }
  const now = Date.now();
  for (const [key, lastSeen] of globalForVisitors.onlineVisitors.entries()) {
    if (now - lastSeen > ONLINE_TTL_MS) {
      globalForVisitors.onlineVisitors.delete(key);
    }
  }
  return globalForVisitors.onlineVisitors;
}

function getBangkokDateKey(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "01";
  const d = parts.find((p) => p.type === "day")?.value || "01";
  return `${y}-${m}-${d}`;
}

async function readOrSyncDailySetting(incrementIfNewDayVisit: boolean) {
  const todayKey = getBangkokDateKey();
  const setting = await prisma.siteSetting.findUnique({
    where: { id: 1 },
    select: { visitorToday: true, visitorTotal: true, visitorDate: true },
  });

  if (!setting) {
    const created = await prisma.siteSetting.create({
      data: {
        ...DEFAULT_SITE_SETTING,
        visitorToday: incrementIfNewDayVisit ? 1 : DEFAULT_SITE_SETTING.visitorToday,
        visitorTotal: incrementIfNewDayVisit
          ? DEFAULT_SITE_SETTING.visitorTotal + 1
          : DEFAULT_SITE_SETTING.visitorTotal,
        visitorDate: todayKey,
      },
      select: { visitorToday: true, visitorTotal: true, visitorDate: true },
    });
    return created;
  }

  const isNewDay = setting.visitorDate !== todayKey;
  if (isNewDay || incrementIfNewDayVisit) {
    const nextToday = isNewDay
      ? incrementIfNewDayVisit
        ? 1
        : setting.visitorDate
          ? 0
          : setting.visitorToday
      : setting.visitorToday + 1;
    const nextTotal = incrementIfNewDayVisit
      ? setting.visitorTotal + 1
      : setting.visitorTotal;

    const updated = await prisma.siteSetting.update({
      where: { id: 1 },
      data: {
        visitorToday: nextToday,
        visitorTotal: nextTotal,
        visitorDate: todayKey,
      },
      select: { visitorToday: true, visitorTotal: true, visitorDate: true },
    });

    if (incrementIfNewDayVisit) {
      try {
        revalidateTag("site-data");
      } catch {
        // Ignore outside request cache scope
      }
    }
    return updated;
  }

  return setting;
}

export async function GET() {
  const onlineMap = getOnlineMap();
  try {
    const stats = await readOrSyncDailySetting(false);
    return NextResponse.json(
      {
        online: Math.max(1, onlineMap.size),
        today: stats.visitorToday,
        total: stats.visitorTotal,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        online: Math.max(1, onlineMap.size),
        today: DEFAULT_SITE_SETTING.visitorToday,
        total: DEFAULT_SITE_SETTING.visitorTotal,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existingVid = cookieStore.get(VISITOR_ID_COOKIE)?.value;
  const existingDay = cookieStore.get(VISITOR_DAY_COOKIE)?.value;

  let body: { action?: string } = {};
  try {
    body = (await req.json()) as { action?: string };
  } catch {
    // Heartbeat without JSON body is valid
  }

  const onlineMap = getOnlineMap();
  const vid = existingVid || crypto.randomUUID();

  if (body.action === "leave") {
    onlineMap.delete(vid);
    return NextResponse.json({ ok: true, online: onlineMap.size });
  }

  onlineMap.set(vid, Date.now());
  const todayKey = getBangkokDateKey();
  const isNewVisitToday = existingDay !== todayKey;

  let todayCount = DEFAULT_SITE_SETTING.visitorToday;
  let totalCount = DEFAULT_SITE_SETTING.visitorTotal;

  try {
    const stats = await readOrSyncDailySetting(isNewVisitToday);
    todayCount = stats.visitorToday;
    totalCount = stats.visitorTotal;
  } catch {
    // Fallback gracefully if DB is temporarily unreachable
  }

  const res = NextResponse.json(
    {
      online: Math.max(1, onlineMap.size),
      today: todayCount,
      total: totalCount,
    },
    { headers: { "Cache-Control": "no-store" } }
  );

  const isSecure = process.env.COOKIE_SECURE === "true";
  if (!existingVid) {
    res.cookies.set({
      name: VISITOR_ID_COOKIE,
      value: vid,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      secure: isSecure,
    });
  }
  if (isNewVisitToday) {
    res.cookies.set({
      name: VISITOR_DAY_COOKIE,
      value: todayKey,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 2,
      secure: isSecure,
    });
  }

  return res;
}
