export const NEWS_CATEGORY_LABELS = {
  NEWS: "ข่าวประชาสัมพันธ์",
  ANNOUNCEMENT: "ประกาศ",
  RESULT: "ผลการแข่งขัน",
  GALLERY: "ภาพกิจกรรม",
} as const;

export const SCHEDULE_CATEGORY_LABELS = {
  CEREMONY: "พิธีการ",
  COMPETITION: "การแข่งขัน",
  MEETING: "ประชุม",
  ACTIVITY: "กิจกรรม",
  OTHER: "อื่น ๆ",
} as const;

export const COMPETITION_TYPE_LABELS = {
  PROFESSIONAL: "ทักษะวิชาชีพ",
  BASIC: "ทักษะพื้นฐาน",
  SHORT_COURSE: "ทักษะระยะสั้น",
} as const;

export const DOCUMENT_CATEGORY_LABELS = {
  GUIDE: "คู่มือ/เกณฑ์การแข่งขัน",
  OFFICIAL: "หนังสือราชการ/ประกาศ",
  SOUVENIR: "สูจิบัตร",
  OTHER: "เอกสารอื่น ๆ",
} as const;

export const ACCOMMODATION_TYPE_LABELS = {
  HOTEL: "โรงแรม",
  RESORT: "รีสอร์ท",
  HOMESTAY: "โฮมสเตย์/เกสต์เฮาส์",
} as const;

export function formatThaiDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}
