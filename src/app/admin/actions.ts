"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  AccommodationType,
  CompetitionType,
  DocumentCategory,
  NewsCategory,
  ScheduleCategory,
} from "@prisma/client";
import {
  createSessionToken,
  getAdminSession,
  getSessionCookieConfig,
} from "@/lib/auth";
import { DEFAULT_SITE_SETTING } from "@/lib/default-settings";
import { migrateDatabase39To35 } from "@/lib/migrate-35";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

function revalidatePublicAll() {
  revalidateTag("site-data");
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/schedule");
  revalidatePath("/competitions");
  revalidatePath("/venues");
  revalidatePath("/accommodation");
  revalidatePath("/documents");
  revalidatePath("/gallery");
  revalidatePath("/contact");
  revalidatePath("/admin");
}

// --- NEWS ---
export async function createNewsAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "NEWS") as NewsCategory;
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const coverImage = String(formData.get("coverImage") || "").trim() || null;
  const attachmentUrl = String(formData.get("attachmentUrl") || "").trim() || null;
  const attachmentName = String(formData.get("attachmentName") || "").trim() || null;
  const isFeatured = formData.get("isFeatured") === "on";
  if (!title || !excerpt || !content) return;

  await prisma.news.create({
    data: {
      title,
      category,
      excerpt,
      content,
      coverImage,
      attachmentUrl,
      attachmentName,
      isFeatured,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/news");
}

export async function updateNewsAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "NEWS") as NewsCategory;
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const coverImage = String(formData.get("coverImage") || "").trim() || null;
  const attachmentUrl = String(formData.get("attachmentUrl") || "").trim() || null;
  const attachmentName = String(formData.get("attachmentName") || "").trim() || null;
  const isFeatured = formData.get("isFeatured") === "on";
  if (!id || !title || !excerpt || !content) return;

  await prisma.news.update({
    where: { id },
    data: {
      title,
      category,
      excerpt,
      content,
      coverImage,
      attachmentUrl,
      attachmentName,
      isFeatured,
    },
  });
  revalidatePublicAll();
  revalidatePath(`/news/${id}`);
  revalidatePath("/admin/news");
}

export async function toggleNewsFeaturedAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const current = formData.get("current") === "true";
  await prisma.news.update({
    where: { id },
    data: { isFeatured: !current },
  });
  revalidatePublicAll();
  revalidatePath("/admin/news");
}

export async function deleteNewsAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.news.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/news");
}

// --- VENUES ---
export async function createVenueAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const shortName = String(formData.get("shortName") || "").trim() || name.slice(0, 20);
  const address = String(formData.get("address") || "จังหวัดเชียงใหม่").trim();
  const mapUrl =
    String(formData.get("mapUrl") || "").trim() ||
    `https://maps.google.com/?q=${encodeURIComponent(name)}`;
  const imageUrl = String(formData.get("imageUrl") || "/images/venue-tech.svg").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const isOpeningVenue = formData.get("isOpeningVenue") === "on";

  if (!name) return;

  await prisma.venue.create({
    data: { name, shortName, address, mapUrl, imageUrl, description, isOpeningVenue },
  });
  revalidatePublicAll();
  revalidatePath("/admin/venues");
  revalidatePath("/admin/competitions");
}

export async function updateVenueAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const shortName = String(formData.get("shortName") || "").trim() || name.slice(0, 20);
  const address = String(formData.get("address") || "จังหวัดเชียงใหม่").trim();
  const mapUrl =
    String(formData.get("mapUrl") || "").trim() ||
    `https://maps.google.com/?q=${encodeURIComponent(name)}`;
  const imageUrl = String(formData.get("imageUrl") || "/images/venue-tech.svg").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const isOpeningVenue = formData.get("isOpeningVenue") === "on";

  if (!id || !name) return;

  await prisma.venue.update({
    where: { id },
    data: { name, shortName, address, mapUrl, imageUrl, description, isOpeningVenue },
  });
  revalidatePublicAll();
  revalidatePath("/admin/venues");
  revalidatePath("/admin/competitions");
}

export async function deleteVenueAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.venue.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/venues");
  revalidatePath("/admin/competitions");
}

// --- COMPETITIONS ---
export async function createCompetitionAction(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const type = String(formData.get("type") || "PROFESSIONAL") as CompetitionType;
  const level = String(formData.get("level") || "ปวส.").trim();
  const subjectGroup = String(formData.get("subjectGroup") || "ช่างอุตสาหกรรม").trim();
  const competitionDate = String(formData.get("competitionDate") || "8 - 12 ก.พ. 2570").trim();
  const registrationTime = String(formData.get("registrationTime") || "08:00 - 08:30 น.").trim();
  const briefingTime = String(formData.get("briefingTime") || "08:30 - 09:00 น.").trim();
  const competitionTime = String(formData.get("competitionTime") || "09:00 - 16:00 น.").trim();
  const room = String(formData.get("room") || "อาคารปฏิบัติการ").trim();
  const coordinatorName = String(formData.get("coordinatorName") || "-").trim();
  const coordinatorPhone = String(formData.get("coordinatorPhone") || "-").trim();
  const committeeChair = String(formData.get("committeeChair") || coordinatorName).trim();
  const attachmentUrl = String(formData.get("attachmentUrl") || "").trim() || null;
  const attachmentName = String(formData.get("attachmentName") || "").trim() || null;
  const venueId = Number(formData.get("venueId"));

  if (!code || !title || !venueId) return;

  await prisma.competition.create({
    data: {
      code,
      title,
      type,
      level,
      subjectGroup,
      competitionDate,
      registrationTime,
      briefingTime,
      competitionTime,
      room,
      coordinatorName,
      coordinatorPhone,
      committeeChair,
      attachmentUrl,
      attachmentName,
      venueId,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/competitions");
}

export async function updateCompetitionAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const code = String(formData.get("code") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const type = String(formData.get("type") || "PROFESSIONAL") as CompetitionType;
  const level = String(formData.get("level") || "ปวส.").trim();
  const subjectGroup = String(formData.get("subjectGroup") || "ช่างอุตสาหกรรม").trim();
  const competitionDate = String(formData.get("competitionDate") || "8 - 12 ก.พ. 2570").trim();
  const registrationTime = String(formData.get("registrationTime") || "ตามกำหนดการสนาม").trim();
  const briefingTime = String(formData.get("briefingTime") || "ตามกำหนดการสนาม").trim();
  const competitionTime = String(formData.get("competitionTime") || "09:00 - 16:00 น.").trim();
  const room = String(formData.get("room") || "-").trim();
  const coordinatorName = String(formData.get("coordinatorName") || "-").trim();
  const coordinatorPhone = String(formData.get("coordinatorPhone") || "-").trim();
  const committeeChair = String(formData.get("committeeChair") || "-").trim();
  const attachmentUrl = String(formData.get("attachmentUrl") || "").trim() || null;
  const attachmentName = String(formData.get("attachmentName") || "").trim() || null;
  const venueId = Number(formData.get("venueId"));

  if (!id || !code || !title || !venueId) return;

  await prisma.competition.update({
    where: { id },
    data: {
      code,
      title,
      type,
      level,
      subjectGroup,
      competitionDate,
      registrationTime,
      briefingTime,
      competitionTime,
      room,
      coordinatorName,
      coordinatorPhone,
      committeeChair,
      attachmentUrl,
      attachmentName,
      venueId,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/competitions");
}

export async function deleteCompetitionAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.competition.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/competitions");
}

// --- SCHEDULE ---
export async function createScheduleAction(formData: FormData) {
  await requireAdmin();
  const dayIndex = Number(formData.get("dayIndex") || 1);
  const dayLabel = String(formData.get("dayLabel") || "").trim();
  const dateText = String(formData.get("dateText") || "").trim();
  const timeRange = String(formData.get("timeRange") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "ACTIVITY") as ScheduleCategory;
  const venueName = String(formData.get("venueName") || "").trim();
  const room = String(formData.get("room") || "").trim() || null;
  const isHighlight = formData.get("isHighlight") === "on";

  if (!dayLabel || !dateText || !timeRange || !title || !venueName) return;

  await prisma.scheduleItem.create({
    data: {
      dayIndex,
      dayLabel,
      dateText,
      timeRange,
      title,
      category,
      venueName,
      room,
      isHighlight,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/schedule");
}

export async function updateScheduleAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const dayIndex = Number(formData.get("dayIndex") || 1);
  const dayLabel = String(formData.get("dayLabel") || "").trim();
  const dateText = String(formData.get("dateText") || "").trim();
  const timeRange = String(formData.get("timeRange") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "ACTIVITY") as ScheduleCategory;
  const venueName = String(formData.get("venueName") || "").trim();
  const room = String(formData.get("room") || "").trim() || null;
  const isHighlight = formData.get("isHighlight") === "on";

  if (!id || !dayLabel || !dateText || !timeRange || !title || !venueName) return;

  await prisma.scheduleItem.update({
    where: { id },
    data: {
      dayIndex,
      dayLabel,
      dateText,
      timeRange,
      title,
      category,
      venueName,
      room,
      isHighlight,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/schedule");
}

export async function deleteScheduleAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.scheduleItem.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/schedule");
}

// --- ACCOMMODATION ---
export async function createAccommodationAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "HOTEL") as AccommodationType;
  const area = String(formData.get("area") || "ในเมือง").trim();
  const address = String(formData.get("address") || "").trim();
  const minPrice = Number(formData.get("minPrice") || 500);
  const maxPrice = Number(formData.get("maxPrice") || 1200);
  const phone = String(formData.get("phone") || "").trim();
  const distanceNote = String(formData.get("distanceNote") || "").trim() || null;

  if (!name || !address || !phone) return;

  await prisma.accommodation.create({
    data: {
      name,
      type,
      area,
      address,
      minPrice,
      maxPrice,
      phone,
      mapUrl: `https://maps.google.com/?q=${encodeURIComponent(name + " เชียงใหม่")}`,
      distanceNote,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/accommodation");
}

export async function updateAccommodationAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "HOTEL") as AccommodationType;
  const area = String(formData.get("area") || "ในเมือง").trim();
  const address = String(formData.get("address") || "").trim();
  const minPrice = Number(formData.get("minPrice") || 500);
  const maxPrice = Number(formData.get("maxPrice") || 1200);
  const phone = String(formData.get("phone") || "").trim();
  const distanceNote = String(formData.get("distanceNote") || "").trim() || null;

  if (!id || !name || !address || !phone) return;

  await prisma.accommodation.update({
    where: { id },
    data: {
      name,
      type,
      area,
      address,
      minPrice,
      maxPrice,
      phone,
      mapUrl: `https://maps.google.com/?q=${encodeURIComponent(name + " เชียงใหม่")}`,
      distanceNote,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/accommodation");
}

export async function deleteAccommodationAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.accommodation.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/accommodation");
}

// --- DOCUMENTS ---
export async function createDocumentAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "GUIDE") as DocumentCategory;
  const fileType = String(formData.get("fileType") || "PDF").trim();
  const fileSize = String(formData.get("fileSize") || "1.0 MB").trim();
  const fileUrl = String(formData.get("fileUrl") || "/documents").trim();
  const isFeatured = formData.get("isFeatured") === "on";

  if (!title || !description) return;

  await prisma.documentItem.create({
    data: {
      title,
      description,
      category,
      fileType,
      fileSize,
      fileUrl,
      isFeatured,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/documents");
}

export async function updateDocumentAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "GUIDE") as DocumentCategory;
  const fileType = String(formData.get("fileType") || "PDF").trim();
  const fileSize = String(formData.get("fileSize") || "1.0 MB").trim();
  const fileUrl = String(formData.get("fileUrl") || "/documents").trim();
  const isFeatured = formData.get("isFeatured") === "on";

  if (!id || !title || !description) return;

  await prisma.documentItem.update({
    where: { id },
    data: {
      title,
      description,
      category,
      fileType,
      fileSize,
      fileUrl,
      isFeatured,
    },
  });
  revalidatePublicAll();
  revalidatePath("/admin/documents");
}

export async function deleteDocumentAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.documentItem.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath("/admin/documents");
}

// --- CMS PAGES & SETTINGS ---
export async function updateSiteSettingsAction(formData: FormData) {
  await requireAdmin();
  const brandTitle = String(formData.get("brandTitle") || "").trim();
  const brandSubtitle = String(formData.get("brandSubtitle") || "").trim();
  const heroLogoUrl =
    String(formData.get("heroLogoUrl") || "").trim() || "/images/aft35-logo.png";
  const brandLogoUrl =
    String(formData.get("brandLogoUrl") || "").trim() || heroLogoUrl;
  const heroTitle = String(formData.get("heroTitle") || "").trim();
  const heroSubtitle = String(formData.get("heroSubtitle") || "").trim();
  const motto = String(formData.get("motto") || "").trim();
  const hostName = String(formData.get("hostName") || "").trim();
  const dateRangeText = String(formData.get("dateRangeText") || "").trim();
  const mainVenue = String(formData.get("mainVenue") || "").trim();
  const openingVenue = String(formData.get("openingVenue") || "").trim();
  const statusBadge = String(formData.get("statusBadge") || "").trim();
  const isEventEnded = formData.get("isEventEnded") === "on";
  const tickerLabel = String(formData.get("tickerLabel") || "ประกาศ").trim();
  const tickerText = String(formData.get("tickerText") || "").trim();
  const tickerUrl = String(formData.get("tickerUrl") || "/documents").trim();
  const promoEyebrow = String(formData.get("promoEyebrow") || "").trim();
  const promoTitle = String(formData.get("promoTitle") || "").trim();
  const promoChecklistRaw = String(formData.get("promoChecklist") || "");
  const promoChecklist = promoChecklistRaw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const promoOrderUrl = String(formData.get("promoOrderUrl") || "/info/souvenir-shirt").trim();
  const contactOrg = String(formData.get("contactOrg") || "").trim();
  const contactPhone = String(formData.get("contactPhone") || "").trim();
  const contactEmail = String(formData.get("contactEmail") || "").trim();
  const contactAddress = String(formData.get("contactAddress") || "").trim();

  const data = {
    brandTitle,
    brandSubtitle,
    brandLogoUrl,
    heroLogoUrl,
    heroTitle,
    heroSubtitle,
    motto,
    hostName,
    dateRangeText,
    mainVenue,
    openingVenue,
    statusBadge,
    isEventEnded,
    tickerLabel,
    tickerText,
    tickerUrl,
    promoEyebrow,
    promoTitle,
    promoChecklist,
    promoOrderUrl,
    contactOrg,
    contactPhone,
    contactEmail,
    contactAddress,
  };

  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: data,
    create: { ...DEFAULT_SITE_SETTING, ...data },
  });
  revalidatePublicAll();
  revalidatePath("/admin/pages");
}

export async function updateInfoPageAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const subtitle = String(formData.get("subtitle") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const attachmentUrl = String(formData.get("attachmentUrl") || "").trim() || null;
  const attachmentName = String(formData.get("attachmentName") || "").trim() || null;

  if (!slug || !title) return;

  await prisma.infoPage.update({
    where: { slug },
    data: { title, subtitle, content, attachmentUrl, attachmentName },
  });
  revalidateTag("site-data");
  revalidatePath(`/info/${slug}`);
  revalidatePath("/admin/pages");
}

export async function syncDatabaseTo35Action() {
  await requireAdmin();
  await migrateDatabase39To35(prisma);
  revalidatePublicAll();
  revalidatePath("/gallery");
  revalidatePath("/admin/pages");
  revalidatePath("/admin/news");
  revalidatePath("/admin/schedule");
  revalidatePath("/admin/documents");
  revalidatePath("/admin/venues");
}

// --- CONTACT MESSAGES ---
export async function markMessageReadAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

// --- ADMIN ACCOUNT ---
export async function updateAdminAccountAction(formData: FormData) {
  const session = await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (!name || !email) {
    throw new Error("กรุณากรอกชื่อและอีเมลผู้ดูแลระบบให้ครบถ้วน");
  }
  if (!currentPassword) {
    throw new Error("กรุณากรอกรหัสผ่านปัจจุบันเพื่อยืนยันตัวตน");
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.userId },
  });
  if (!user) {
    throw new Error("ไม่พบบัญชีผู้ดูแลระบบ");
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new Error("รหัสผ่านปัจจุบันไม่ถูกต้อง");
  }

  if (email !== user.email) {
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing && existing.id !== user.id) {
      throw new Error("อีเมลนี้ถูกใช้งานในระบบแล้ว");
    }
  }

  let passwordHash = user.passwordHash;
  if (newPassword || confirmPassword) {
    if (newPassword.length < 8) {
      throw new Error("รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร");
    }
    if (newPassword !== confirmPassword) {
      throw new Error("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
    }
    passwordHash = await bcrypt.hash(newPassword, 10);
  }

  const updated = await prisma.adminUser.update({
    where: { id: user.id },
    data: { name, email, passwordHash },
  });

  const token = createSessionToken({
    userId: updated.id,
    email: updated.email,
    name: updated.name,
    role: updated.role,
  });
  const cookieStore = await cookies();
  cookieStore.set(getSessionCookieConfig(token));

  revalidatePath("/admin");
  revalidatePath("/admin/pages");
}

// --- GALLERY ALBUMS & PHOTOS ---
export async function createAlbumAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "ภาพกิจกรรม").trim();
  const eventDate = String(formData.get("eventDate") || "ก.พ. 2570").trim();
  const coverUrl =
    String(formData.get("coverUrl") || "").trim() || "/images/gallery-1.svg";
  if (!title) return;

  await prisma.album.create({
    data: { title, category, eventDate, coverUrl },
  });
  revalidatePublicAll();
  revalidatePath("/admin/gallery");
}

export async function updateAlbumAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "ภาพกิจกรรม").trim();
  const eventDate = String(formData.get("eventDate") || "ก.พ. 2570").trim();
  const coverUrl =
    String(formData.get("coverUrl") || "").trim() || "/images/gallery-1.svg";
  if (!id || !title) return;

  await prisma.album.update({
    where: { id },
    data: { title, category, eventDate, coverUrl },
  });
  revalidatePublicAll();
  revalidatePath(`/gallery/${id}`);
  revalidatePath("/admin/gallery");
}

export async function deleteAlbumAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  await prisma.album.delete({ where: { id } });
  revalidatePublicAll();
  revalidatePath(`/gallery/${id}`);
  revalidatePath("/admin/gallery");
}

export async function addAlbumPhotosBulkAction(
  albumId: number,
  items: Array<{ title: string; imageUrl: string }>
) {
  await requireAdmin();
  if (!albumId || items.length === 0) return;

  const lastPhoto = await prisma.albumPhoto.findFirst({
    where: { albumId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  const baseOrder = lastPhoto?.sortOrder ?? 0;

  await prisma.albumPhoto.createMany({
    data: items.map((item, idx) => ({
      albumId,
      title: item.title.trim() || "ภาพกิจกรรม",
      imageUrl: item.imageUrl.trim(),
      sortOrder: baseOrder + idx + 1,
    })),
  });

  const album = await prisma.album.findUnique({
    where: { id: albumId },
    select: { coverUrl: true },
  });
  if (
    album &&
    items[0]?.imageUrl &&
    (!album.coverUrl || album.coverUrl.endsWith(".svg"))
  ) {
    await prisma.album.update({
      where: { id: albumId },
      data: { coverUrl: items[0].imageUrl },
    });
  }

  revalidatePublicAll();
  revalidatePath(`/gallery/${albumId}`);
  revalidatePath("/admin/gallery");
}

export async function addAlbumPhotoAction(formData: FormData) {
  await requireAdmin();
  const albumId = Number(formData.get("albumId"));
  const title = String(formData.get("title") || "ภาพกิจกรรม").trim();
  const imageUrl = String(formData.get("imageUrl") || "").trim();
  if (!albumId || !imageUrl) return;

  const lastPhoto = await prisma.albumPhoto.findFirst({
    where: { albumId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  await prisma.albumPhoto.create({
    data: {
      albumId,
      title,
      imageUrl,
      sortOrder: (lastPhoto?.sortOrder ?? 0) + 1,
    },
  });

  revalidatePublicAll();
  revalidatePath(`/gallery/${albumId}`);
  revalidatePath("/admin/gallery");
}

export async function updateAlbumPhotoAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const albumId = Number(formData.get("albumId"));
  const title = String(formData.get("title") || "ภาพกิจกรรม").trim();
  const imageUrl = String(formData.get("imageUrl") || "").trim();
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (!id || !imageUrl) return;

  await prisma.albumPhoto.update({
    where: { id },
    data: { title, imageUrl, sortOrder },
  });

  revalidatePublicAll();
  if (albumId) revalidatePath(`/gallery/${albumId}`);
  revalidatePath("/admin/gallery");
}

export async function setAlbumCoverAction(formData: FormData) {
  await requireAdmin();
  const albumId = Number(formData.get("albumId"));
  const coverUrl = String(formData.get("coverUrl") || "").trim();
  if (!albumId || !coverUrl) return;

  await prisma.album.update({
    where: { id: albumId },
    data: { coverUrl },
  });

  revalidatePublicAll();
  revalidatePath(`/gallery/${albumId}`);
  revalidatePath("/admin/gallery");
}

export async function deleteAlbumPhotoAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const albumId = Number(formData.get("albumId"));
  if (!id) return;

  await prisma.albumPhoto.delete({ where: { id } });

  revalidatePublicAll();
  if (albumId) revalidatePath(`/gallery/${albumId}`);
  revalidatePath("/admin/gallery");
}

// --- EXCEL & UPLOADED FILES CLEANUP ---
export async function clearImportedExcelAction() {
  await requireAdmin();
  await prisma.$transaction(async (tx) => {
    await tx.competition.deleteMany();
    await tx.venue.deleteMany();
  });

  revalidatePublicAll();
  revalidatePath("/admin/import");
  revalidatePath("/admin/competitions");
  revalidatePath("/admin/venues");
}

export async function deleteUploadedFileAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;

  const fileUrl = `/api/files/${id}`;

  await prisma.$transaction(async (tx) => {
    const site = await tx.siteSetting.findUnique({
      where: { id: 1 },
      select: { brandLogoUrl: true, heroLogoUrl: true },
    });
    if (site) {
      const nextBrand =
        site.brandLogoUrl === fileUrl
          ? "/images/aft35-logo.png"
          : site.brandLogoUrl;
      const nextHero =
        site.heroLogoUrl === fileUrl
          ? "/images/aft35-logo.png"
          : site.heroLogoUrl;
      if (nextBrand !== site.brandLogoUrl || nextHero !== site.heroLogoUrl) {
        await tx.siteSetting.update({
          where: { id: 1 },
          data: { brandLogoUrl: nextBrand, heroLogoUrl: nextHero },
        });
      }
    }

    await tx.news.updateMany({
      where: { coverImage: fileUrl },
      data: { coverImage: null },
    });
    await tx.news.updateMany({
      where: { attachmentUrl: fileUrl },
      data: { attachmentUrl: null, attachmentName: null },
    });
    await tx.competition.updateMany({
      where: { attachmentUrl: fileUrl },
      data: { attachmentUrl: null, attachmentName: null },
    });
    await tx.infoPage.updateMany({
      where: { attachmentUrl: fileUrl },
      data: { attachmentUrl: null, attachmentName: null },
    });
    await tx.album.updateMany({
      where: { coverUrl: fileUrl },
      data: { coverUrl: "/images/gallery-1.svg" },
    });
    await tx.albumPhoto.deleteMany({
      where: { imageUrl: fileUrl },
    });
    await tx.documentItem.updateMany({
      where: { fileUrl },
      data: { fileUrl: "/documents" },
    });
    await tx.uploadedFile.delete({ where: { id } });
  });

  revalidatePublicAll();
  revalidatePath("/admin/documents");
  revalidatePath("/admin/news");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/pages");
  revalidatePath("/admin/competitions");
}
