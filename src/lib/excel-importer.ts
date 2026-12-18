import * as XLSX from "xlsx";
import type { CompetitionType } from "@prisma/client";

export interface ParsedVenue {
  name: string;
  shortName: string;
  address: string;
  mapUrl: string;
  imageUrl: string;
  description: string;
}

export interface ParsedCompetition {
  seq: number;
  code: string;
  title: string;
  type: CompetitionType;
  level: string;
  subjectGroup: string;
  competitionDate: string;
  registrationTime: string;
  briefingTime: string;
  competitionTime: string;
  room: string;
  coordinatorName: string;
  coordinatorPhone: string;
  committeeChair: string;
  venueName: string;
}

export interface ParsedExcelResult {
  format: "HIERARCHICAL_NATIONAL" | "FLAT_TABLE";
  sheetName: string;
  meta: {
    eventTitle?: string;
    dateRangeText?: string;
    province?: string;
    hostCoordinator?: string;
  };
  venues: ParsedVenue[];
  competitions: ParsedCompetition[];
  warnings: string[];
}

const THAI_MONTHS_SHORT = [
  "",
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

function formatExcelDateSerial(serial: number): string {
  // Excel 1900 epoch starts at 1899-12-30
  const ms = Math.round((serial - 25569) * 86400 * 1000);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(serial);
  const day = d.getUTCDate();
  const month = d.getUTCMonth() + 1;
  let year = d.getUTCFullYear();

  // Handle Thai Excel input quirks:
  // e.g. user typed "8/2/70" -> Excel stored 1970-02-08 (25607)
  // or user typed "8/2/2570" -> Excel stored 2570-02-08 (244753)
  if (year >= 1965 && year <= 1989) {
    year = 2500 + (year - 1900);
  } else if (year < 2400) {
    year = year + 543;
  }
  return `${day} ${THAI_MONTHS_SHORT[month] || month} ${year}`;
}

function cellToString(val: unknown, isDateCol = false): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "number") {
    if (isDateCol && val > 10000) {
      return formatExcelDateSerial(val);
    }
    return String(val);
  }
  return String(val).replace(/\r\n/g, "\n").trim();
}

function cleanText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function normalizeVenueName(lines: string[]): string {
  const joined = cleanText(lines.join(" "));
  if (!joined) return "รอคณะกรรมการระดับชาติพิจารณา";
  if (joined.includes("คกก.ชาติ")) {
    return "รอคณะกรรมการระดับชาติพิจารณา";
  }
  if (joined.includes("โปลิเทคนิคลานนา")) {
    return "วิทยาลัยเทคโนโลยีโปลิเทคนิคลานนา เชียงใหม่";
  }
  if (joined.includes("พาณิชยการลานนา")) {
    return "วิทยาลัยเทคโนโลยีพาณิชยการลานนา เชียงใหม่";
  }
  return joined.replace(/^วิทยาเทคโนโลยี/, "วิทยาลัยเทคโนโลยี");
}

function buildVenueMeta(name: string, index: number, defaultProvince: string): ParsedVenue {
  const shortMap: Array<[string, string, string, string]> = [
    [
      "วิทยาลัยเทคนิคเชียงใหม่",
      "วท.เชียงใหม่",
      "ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
      "/images/venue-tech.svg",
    ],
    [
      "วิทยาลัยอาชีวศึกษาเชียงใหม่",
      "วอศ.เชียงใหม่",
      "ถ.พระปกเกล้า ต.พระสิงห์ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
      "/images/venue-voc.svg",
    ],
    [
      "วิทยาลัยสารพัดช่างเชียงใหม่",
      "วสช.เชียงใหม่",
      "ถ.ห้วยแก้ว ต.ช้างเผือก อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50300",
      "/images/venue-poly.svg",
    ],
    [
      "วิทยาลัยเทคนิคสารภี",
      "วท.สารภี",
      "อ.สารภี จ.เชียงใหม่ 50140",
      "/images/venue-tech.svg",
    ],
    [
      "วิทยาลัยเทคโนโลยีโปลิเทคนิคลานนา เชียงใหม่",
      "โปลิเทคนิคลานนา",
      "ถ.สุขเกษม ต.ป่าตัน อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50300",
      "/images/venue-school.svg",
    ],
    [
      "วิทยาลัยเทคโนโลยีพาณิชยการลานนา เชียงใหม่",
      "LCC เชียงใหม่",
      "ต.ช้างเผือก อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50300",
      "/images/venue-voc.svg",
    ],
    [
      "วิทยาลัยเทคนิคนครลำปาง",
      "วท.นครลำปาง",
      "อ.เกาะคา จ.ลำปาง 52130",
      "/images/venue-tech.svg",
    ],
    [
      "โรงเรียนหอพระ",
      "รร.หอพระ",
      "ต.ศรีภูมิ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
      "/images/venue-school.svg",
    ],
    [
      "รอคณะกรรมการระดับชาติพิจารณา",
      "รอ คกก.ชาติ",
      "อยู่ระหว่างคณะกรรมการระดับชาติกำหนดสถานที่",
      "/images/venue-gym.svg",
    ],
  ];

  const found = shortMap.find(([full]) => full === name);
  const fallbacks = [
    "/images/venue-tech.svg",
    "/images/venue-voc.svg",
    "/images/venue-poly.svg",
    "/images/venue-school.svg",
    "/images/venue-gym.svg",
  ];

  if (found) {
    return {
      name,
      shortName: found[1],
      address: found[2],
      mapUrl: `https://maps.google.com/?q=${encodeURIComponent(name)}`,
      imageUrl: found[3],
      description: `สถานที่จัดการแข่งขันทักษะ อวท. (${name})`,
    };
  }

  const shortName = name
    .replace("วิทยาลัยเทคนิค", "วท.")
    .replace("วิทยาลัยอาชีวศึกษา", "วอศ.")
    .replace("วิทยาลัยสารพัดช่าง", "วสช.")
    .replace("วิทยาลัยการอาชีพ", "วก.")
    .replace("วิทยาลัยเทคโนโลยี", "วทล.")
    .replace("โรงเรียน", "รร.")
    .slice(0, 22);

  return {
    name,
    shortName,
    address: defaultProvince || "จังหวัดเชียงใหม่",
    mapUrl: `https://maps.google.com/?q=${encodeURIComponent(name)}`,
    imageUrl: fallbacks[index % fallbacks.length],
    description: `สถานที่จัดการแข่งขันทักษะ อวท. (${name})`,
  };
}

function cleanGroupLabel(raw: string): string {
  return cleanText(raw)
    .replace(/^\d+(\.\d+)*\.?\s*/, "")
    .replace(/^ประเภทวิชา/, "")
    .replace(/^กลุ่มสมรรถนะ/, "สมรรถนะ")
    .trim();
}

function extractShortCompetitionDate(jLines: string[], fallbackDateRange: string): string {
  const joined = cleanText(jLines.join(" "));
  if (!joined) return fallbackDateRange;

  // Try extracting Thai date expression like "8 ก.พ.70" or "10 - 11 กุมภาพันธ์ 2570"
  const m = joined.match(
    /(?:วันที่\s*)?(\d{1,2}(?:\s*[-–]\s*\d{1,2})?\s*(?:ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.|มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม)(?:\s*\d{4}|\s*\d{2})?)/
  );
  if (m && m[1]) {
    let text = cleanText(m[1])
      .replace("กุมภาพันธ์", "ก.พ.")
      .replace("มกราคม", "ม.ค.")
      .replace("มีนาคม", "มี.ค.")
      .replace("ธันวาคม", "ธ.ค.");
    if (/(?<!\d)70$/.test(text)) {
      text = text.replace(/(?<!\d)70$/, " 2570");
    } else if (/(?<!\d)69$/.test(text)) {
      text = text.replace(/(?<!\d)69$/, " 2569");
    } else if (!/\d{4}$/.test(text)) {
      text = `${text} 2570`;
    }
    return cleanText(text);
  }
  return joined.slice(0, 40);
}

function combineDateLocation(dateTimeLines: string[], locLines: string[], fallback: string): string {
  const dt = cleanText(dateTimeLines.join(" "));
  const loc = cleanText(locLines.join(" "));
  if (dt && loc) return `${dt} (${loc})`;
  if (dt) return dt;
  if (loc) return loc;
  return fallback;
}

export function parseCompetitionExcel(buffer: Buffer): ParsedExcelResult {
  const wb = XLSX.read(buffer, { type: "buffer", cellDates: false });
  const preferredSheetName =
    wb.SheetNames.find((n) => n.includes("ตาราง") || n.includes("ทักษะ")) ||
    wb.SheetNames[0];
  const sheet = wb.Sheets[preferredSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: "",
  });

  // Check if Flat Table format (header row contains "code" / "รหัส" and "title" / "ชื่อรายการ")
  const firstRowStr = (rows[0] || []).map((c) => cleanText(String(c || "")).toLowerCase());
  if (
    (firstRowStr.includes("code") || firstRowStr.includes("รหัส")) &&
    (firstRowStr.includes("title") || firstRowStr.includes("ชื่อรายการ") || firstRowStr.includes("ชื่อรายการแข่งขัน"))
  ) {
    return parseFlatTable(rows, preferredSheetName);
  }

  return parseHierarchicalNational(rows, preferredSheetName);
}

function parseFlatTable(rows: unknown[][], sheetName: string): ParsedExcelResult {
  const headers = (rows[0] || []).map((c) => cleanText(String(c || "")).toLowerCase());
  const colIdx = (names: string[]) => headers.findIndex((h) => names.includes(h));

  const iCode = colIdx(["code", "รหัส"]);
  const iTitle = colIdx(["title", "ชื่อรายการ", "ชื่อรายการแข่งขัน"]);
  const iType = colIdx(["type", "ประเภท"]);
  const iLevel = colIdx(["level", "ระดับ"]);
  const iGroup = colIdx(["subjectgroup", "กลุ่มวิชา", "ประเภทวิชา"]);
  const iDate = colIdx(["competitiondate", "วันแข่งขัน", "วันที่"]);
  const iReg = colIdx(["registrationtime", "ลงทะเบียน"]);
  const iBrief = colIdx(["briefingtime", "ประชุมชี้แจง", "ประชุม"]);
  const iTime = colIdx(["competitiontime", "เวลาแข่งขัน"]);
  const iVenue = colIdx(["venue", "สนามแข่งขัน", "สถานที่"]);
  const iRoom = colIdx(["room", "ห้อง", "ห้องแข่งขัน"]);
  const iCoord = colIdx(["coordinatorname", "ผู้ประสานงาน"]);
  const iPhone = colIdx(["coordinatorphone", "เบอร์โทร", "โทรศัพท์"]);
  const iChair = colIdx(["committeechair", "ประธานกรรมการ", "คณะกรรมการ"]);

  const competitions: ParsedCompetition[] = [];
  const venueNames: string[] = [];
  const warnings: string[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const title = cleanText(cellToString(row[iTitle]));
    if (!title) continue;
    const rawType = cleanText(cellToString(row[iType])).toUpperCase();
    let type: CompetitionType = "PROFESSIONAL";
    if (rawType.includes("BASIC") || rawType.includes("พื้นฐาน")) type = "BASIC";
    else if (rawType.includes("SHORT") || rawType.includes("ระยะสั้น")) type = "SHORT_COURSE";

    const venueName = cleanText(cellToString(row[iVenue])) || "รอคณะกรรมการระดับชาติพิจารณา";
    if (!venueNames.includes(venueName)) venueNames.push(venueName);

    const code =
      (iCode >= 0 ? cleanText(cellToString(row[iCode])) : "") ||
      `ITEM-${String(competitions.length + 1).padStart(2, "0")}`;

    competitions.push({
      seq: competitions.length + 1,
      code,
      title,
      type,
      level: (iLevel >= 0 ? cleanText(cellToString(row[iLevel])) : "") || "ปวช./ปวส.",
      subjectGroup: (iGroup >= 0 ? cleanText(cellToString(row[iGroup])) : "") || "ทั่วไป",
      competitionDate:
        (iDate >= 0 ? cleanText(cellToString(row[iDate], true)) : "") || "8 - 12 ก.พ. 2570",
      registrationTime:
        (iReg >= 0 ? cleanText(cellToString(row[iReg], true)) : "") || "ตามกำหนดการสนาม",
      briefingTime:
        (iBrief >= 0 ? cleanText(cellToString(row[iBrief], true)) : "") || "ตามกำหนดการสนาม",
      competitionTime:
        (iTime >= 0 ? cleanText(cellToString(row[iTime], true)) : "") || "08:00 - 17:00 น.",
      room: (iRoom >= 0 ? cleanText(cellToString(row[iRoom])) : "") || "-",
      coordinatorName: (iCoord >= 0 ? cleanText(cellToString(row[iCoord])) : "") || "-",
      coordinatorPhone: (iPhone >= 0 ? cleanText(cellToString(row[iPhone])) : "") || "-",
      committeeChair: (iChair >= 0 ? cleanText(cellToString(row[iChair])) : "") || "-",
      venueName,
    });
  }

  if (competitions.length === 0) {
    warnings.push("ไม่พบแถวข้อมูลรายการแข่งขันในตาราง");
  }

  const venues = venueNames.map((name, idx) => buildVenueMeta(name, idx, "จังหวัดเชียงใหม่"));

  return {
    format: "FLAT_TABLE",
    sheetName,
    meta: {},
    venues,
    competitions,
    warnings,
  };
}

function parseHierarchicalNational(rows: unknown[][], sheetName: string): ParsedExcelResult {
  const meta: ParsedExcelResult["meta"] = {};
  const warnings: string[] = [];

  // Extract metadata from top rows (before table header)
  let headerEndRow = 5;
  for (let r = 0; r < Math.min(rows.length, 15); r++) {
    const rowText = (rows[r] || []).map((c) => cleanText(cellToString(c))).filter(Boolean).join(" ");
    if (rowText.includes("งานประชุมวิชาการ")) {
      meta.eventTitle = rowText;
    }
    if (rowText.includes("ระหว่างวันที่")) {
      const mDate = rowText.match(/ระหว่างวันที่\s+(.+?)(?:\s+ณ\s+(.+))?$/);
      if (mDate) {
        meta.dateRangeText = cleanText(mDate[1]);
        if (mDate[2]) meta.province = cleanText(mDate[2]);
      }
    }
    if (rowText.includes("ผู้ประสานงาน") && !rowText.includes("ชื่อผู้ประสานงาน")) {
      meta.hostCoordinator = rowText;
    }
    if (cleanText(cellToString((rows[r] || [])[0])) === "ที่") {
      headerEndRow = r + 1;
      // Check if next row is sub-header ("วัน/เวลา", "สถานที่")
      const nextF = cleanText(cellToString((rows[r + 1] || [])[5]));
      if (nextF.includes("วัน/เวลา")) {
        headerEndRow = r + 2;
      }
      break;
    }
  }

  const fallbackDateRange = meta.dateRangeText
    ? meta.dateRangeText
        .replace("กุมภาพันธ์", "ก.พ.")
        .replace("มกราคม", "ม.ค.")
        .replace("ธันวาคม", "ธ.ค.")
    : "8 - 12 ก.พ. 2570";

  let currentType: CompetitionType = "PROFESSIONAL";
  let currentGroup = "ทั่วไป";

  interface WorkingRec {
    seq: number;
    type: CompetitionType;
    subjectGroup: string;
    bLines: string[];
    cLines: string[];
    eLines: string[];
    fLines: string[];
    gLines: string[];
    hLines: string[];
    iLines: string[];
    jLines: string[];
    kLines: string[];
    lLines: string[];
    mLines: string[];
    nLines: string[];
    oLines: string[];
  }

  let active: WorkingRec | null = null;
  const completed: WorkingRec[] = [];

  const flushActive = () => {
    if (active) {
      completed.push(active);
      active = null;
    }
  };

  for (let r = headerEndRow; r < rows.length; r++) {
    const row = rows[r] || [];
    const a = cleanText(cellToString(row[0]));
    const b = cleanText(cellToString(row[1]));
    const c = cleanText(cellToString(row[2]));
    const dRaw = row[3];
    const dStr = cleanText(cellToString(dRaw));
    const e = cleanText(cellToString(row[4]));
    const f = cleanText(cellToString(row[5], true));
    const g = cleanText(cellToString(row[6]));
    const h = cleanText(cellToString(row[7], true));
    const i = cleanText(cellToString(row[8]));
    const j = cleanText(cellToString(row[9], true));
    const k = cleanText(cellToString(row[10]));
    const l = cleanText(cellToString(row[11]));
    const m = cleanText(cellToString(row[12]));
    const n = cleanText(cellToString(row[13]));
    const o = cleanText(cellToString(row[14]));

    const hasAny = Boolean(a || b || c || dStr || e || f || g || h || i || j || k || l || m || n || o);
    if (!hasAny) {
      flushActive();
      continue;
    }

    // Main section switches in column A
    if (a.includes("ทักษะวิชาชีพระยะสั้น")) {
      flushActive();
      currentType = "SHORT_COURSE";
      currentGroup = "วิชาชีพระยะสั้น";
      continue;
    }
    if (a === "ทักษะพื้นฐาน") {
      flushActive();
      currentType = "BASIC";
      currentGroup = "ทักษะพื้นฐาน";
      continue;
    }
    if (a === "ทักษะวิชาชีพ") {
      flushActive();
      currentType = "PROFESSIONAL";
      continue;
    }

    // Check if Col D is a competition number (1..999)
    const seqNum = dStr ? Number(dStr) : NaN;
    const isCompetitionStart = Number.isFinite(seqNum) && seqNum > 0 && Boolean(b);

    if (isCompetitionStart) {
      flushActive();
      active = {
        seq: Math.round(seqNum),
        type: currentType,
        subjectGroup: currentGroup,
        bLines: b ? [b] : [],
        cLines: c ? [c] : [],
        eLines: e ? [e] : [],
        fLines: f ? [f] : [],
        gLines: g ? [g] : [],
        hLines: h ? [h] : [],
        iLines: i ? [i] : [],
        jLines: j ? [j] : [],
        kLines: k ? [k] : [],
        lLines: l ? [l] : [],
        mLines: m ? [m] : [],
        nLines: n ? [n] : [],
        oLines: o ? [o] : [],
      };
      continue;
    }

    // Category / Group / Sub-branch header rows (Col A has value, Col D is empty)
    if (a && !dStr) {
      flushActive();
      // Top-level subject group: e.g. "1. ประเภทวิชาช่างอุตสาหกรรม" or "1.0" + Col B "กลุ่มสมรรถนะ..."
      if (/^\d+\.?$/.test(a) || /^\d+\.0$/.test(a) || a.includes("ประเภทวิชา")) {
        const label = b ? cleanGroupLabel(b) : cleanGroupLabel(a);
        if (label) currentGroup = label;
      } else if (currentType === "SHORT_COURSE" && /^\d+\.\d+$/.test(a) && b) {
        currentGroup = `ระยะสั้น - ${cleanGroupLabel(b).replace(/^สาขาวิชา/, "")}`;
      }
      continue;
    }

    // Continuation row of the active competition
    if (active) {
      if (b) active.bLines.push(b);
      if (c) active.cLines.push(c);
      if (e) active.eLines.push(e);
      if (f) active.fLines.push(f);
      if (g) active.gLines.push(g);
      if (h) active.hLines.push(h);
      if (i) active.iLines.push(i);
      if (j) active.jLines.push(j);
      if (k) active.kLines.push(k);
      if (l) active.lLines.push(l);
      if (m) active.mLines.push(m);
      if (n) active.nLines.push(n);
      if (o) active.oLines.push(o);
    }
  }
  flushActive();

  const venueNames: string[] = [];
  const competitions: ParsedCompetition[] = completed.map((rec) => {
    const venueName = normalizeVenueName(rec.lLines);
    if (!venueNames.includes(venueName)) {
      venueNames.push(venueName);
    }

    const prefix =
      rec.type === "PROFESSIONAL" ? "PRO" : rec.type === "SHORT_COURSE" ? "SHRT" : "BAS";
    const code = `${prefix}-${String(rec.seq).padStart(2, "0")}`;

    return {
      seq: rec.seq,
      code,
      title: cleanText(rec.bLines.join(" ")),
      type: rec.type,
      level: cleanText(rec.cLines.join(" ")) || "ปวช./ปวส.",
      subjectGroup: rec.subjectGroup,
      competitionDate: extractShortCompetitionDate(rec.jLines, fallbackDateRange),
      registrationTime: combineDateLocation(rec.fLines, rec.gLines, "ตามกำหนดการสนาม"),
      briefingTime: combineDateLocation(rec.hLines, rec.iLines, "ตามกำหนดการสนาม"),
      competitionTime: combineDateLocation(rec.jLines, rec.kLines, `${fallbackDateRange} (ตามกำหนดการสนาม)`),
      room: cleanText(rec.mLines.join(" / ")) || "-",
      coordinatorName: cleanText(rec.nLines.join(", ")) || "-",
      coordinatorPhone: cleanText(rec.oLines.join(", ")) || "-",
      committeeChair: cleanText(rec.eLines.filter((x) => x !== "*").join(" / ")) || "-",
      venueName,
    };
  });

  if (competitions.length === 0) {
    warnings.push("ไม่พบรายการแข่งขันในไฟล์ Excel กรุณาตรวจสอบรูปแบบหัวตาราง");
  }

  const venues = venueNames.map((name, idx) =>
    buildVenueMeta(name, idx, meta.province || "จังหวัดเชียงใหม่")
  );

  return {
    format: "HIERARCHICAL_NATIONAL",
    sheetName,
    meta,
    venues,
    competitions,
    warnings,
  };
}
