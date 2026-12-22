"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Paperclip,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import { AttachmentBox } from "@/components/AttachmentBox";
import { CountUp } from "@/components/CountUp";
import { COMPETITION_TYPE_LABELS } from "@/lib/labels";

export interface CompetitionDto {
  id: number;
  code: string;
  title: string;
  type: keyof typeof COMPETITION_TYPE_LABELS;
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
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  venueId: number;
  venue: {
    id: number;
    name: string;
    shortName: string;
    mapUrl: string;
  };
}

export interface VenueOption {
  id: number;
  name: string;
  shortName: string;
}

export function CompetitionsClient({
  competitions,
  venues,
  initialType,
  initialVenueId,
}: {
  competitions: CompetitionDto[];
  venues: VenueOption[];
  initialType?: string;
  initialVenueId?: number;
}) {
  const [selectedType, setSelectedType] = useState<string>(initialType || "ALL");
  const [selectedVenue, setSelectedVenue] = useState<string>(
    initialVenueId ? String(initialVenueId) : "ALL"
  );
  const [selectedDate, setSelectedDate] = useState<string>("ALL");
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [detailItem, setDetailItem] = useState<CompetitionDto | null>(null);

  const dates = useMemo(
    () => Array.from(new Set(competitions.map((c) => c.competitionDate))),
    [competitions]
  );
  const groups = useMemo(
    () => Array.from(new Set(competitions.map((c) => c.subjectGroup))),
    [competitions]
  );

  const counts = useMemo(() => {
    return {
      ALL: competitions.length,
      PROFESSIONAL: competitions.filter((c) => c.type === "PROFESSIONAL").length,
      BASIC: competitions.filter((c) => c.type === "BASIC").length,
      SHORT_COURSE: competitions.filter((c) => c.type === "SHORT_COURSE").length,
    };
  }, [competitions]);

  const filtered = useMemo(() => {
    return competitions.filter((c) => {
      if (selectedType !== "ALL" && c.type !== selectedType) return false;
      if (selectedVenue !== "ALL" && String(c.venueId) !== selectedVenue)
        return false;
      if (selectedDate !== "ALL" && c.competitionDate !== selectedDate)
        return false;
      if (selectedGroup !== "ALL" && c.subjectGroup !== selectedGroup)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const match =
          c.title.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.venue.name.toLowerCase().includes(q) ||
          c.coordinatorName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [
    competitions,
    selectedType,
    selectedVenue,
    selectedDate,
    selectedGroup,
    searchQuery,
  ]);

  // Venue chart data
  const venueStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of competitions) {
      map.set(c.venue.shortName, (map.get(c.venue.shortName) || 0) + 1);
    }
    const max = Math.max(1, ...Array.from(map.values()));
    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
      pct: Math.round((count / max) * 100),
    }));
  }, [competitions]);

  // Date chart data
  const dateStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of competitions) {
      map.set(c.competitionDate, (map.get(c.competitionDate) || 0) + 1);
    }
    const max = Math.max(1, ...Array.from(map.values()));
    return Array.from(map.entries()).map(([date, count]) => ({
      date,
      count,
      pct: Math.round((count / max) * 100),
    }));
  }, [competitions]);

  return (
    <div className="space-y-8">
      {/* 4 Clickable Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: "ALL", label: "ทั้งหมด", count: counts.ALL },
          {
            key: "PROFESSIONAL",
            label: "ทักษะวิชาชีพ",
            count: counts.PROFESSIONAL,
          },
          { key: "BASIC", label: "ทักษะพื้นฐาน", count: counts.BASIC },
          {
            key: "SHORT_COURSE",
            label: "ทักษะระยะสั้น",
            count: counts.SHORT_COURSE,
          },
        ].map((tile) => (
          <button
            key={tile.key}
            type="button"
            onClick={() => setSelectedType(tile.key)}
            className={`rounded-2xl p-5 text-left border transition-all ${
              selectedType === tile.key
                ? "bg-gradient-to-br from-[#05163f] via-[#154cc2] to-[#0284c7] text-white border-[#38bdf8]/50 shadow-[0_14px_30px_-14px_rgba(14,165,233,0.5)]"
                : "bg-white text-[#05163f] border-[#dbeafe] hover:border-[#38bdf8] hover:bg-[#f5faff]"
            }`}
          >
            <div
              className={`font-head font-bold text-3xl ${
                selectedType === tile.key ? "text-[#67e8f9]" : "text-[#1d4ed8]"
              }`}
            >
              <CountUp target={tile.count} duration={700} />
            </div>
            <div className="text-sm font-medium mt-1">{tile.label}</div>
          </button>
        ))}
      </div>

      {/* Summary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#dbeafe] p-5 shadow-sm">
          <h2 className="font-head font-semibold text-base text-[#0a2463] mb-4">
            จำนวนรายการแข่งขันแยกตามสนามแข่งขัน
          </h2>
          <div className="space-y-3">
            {venueStats.map((v) => (
              <div key={v.name} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-[#1f2433]">
                  <span>{v.name}</span>
                  <span className="font-bold text-[#1d4ed8]">
                    {v.count} รายการ
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#e0f2fe] overflow-hidden">
                  <div
                    className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-[#0f3896] via-[#1d4ed8] to-[#22d3ee]"
                    style={{ width: `${v.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#dbeafe] p-5 shadow-sm">
          <h2 className="font-head font-semibold text-base text-[#0a2463] mb-4">
            จำนวนรายการแข่งขันแยกตามวันแข่งขัน
          </h2>
          <div className="space-y-3">
            {dateStats.map((d) => (
              <div key={d.date} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-[#1f2433]">
                  <span>{d.date}</span>
                  <span className="font-bold text-[#0284c7]">
                    {d.count} รายการ
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#e0f2fe] overflow-hidden">
                  <div
                    className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-[#0284c7] to-[#22d3ee]"
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-[#f0f9ff] border border-[#dbeafe] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#677089] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อทักษะ / รหัส / สนาม..."
            className="w-full rounded-[10px] border border-[#dbeafe] bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <select
          value={selectedVenue}
          onChange={(e) => setSelectedVenue(e.target.value)}
          className="rounded-[10px] border border-[#dbeafe] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">ทุกสนามแข่งขัน</option>
          {venues.map((v) => (
            <option key={v.id} value={String(v.id)}>
              {v.name}
            </option>
          ))}
        </select>

        <select
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-[10px] border border-[#dbeafe] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">ทุกวันแข่งขัน</option>
          {dates.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="rounded-[10px] border border-[#dbeafe] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">ทุกกลุ่มวิชา</option>
          {groups.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Results Count */}
      <div className="text-sm text-[#677089]">
        แสดง <strong className="text-[#0a2463]">{filtered.length}</strong>{" "}
        รายการ จากทั้งหมด {competitions.length} รายการ
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#dbeafe] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[#041234] via-[#0f3896] to-[#0284c7] text-white font-head">
                <th className="py-3.5 px-4">รายการแข่งขัน</th>
                <th className="py-3.5 px-4">ประเภท</th>
                <th className="py-3.5 px-4 hidden md:table-cell">ระดับ</th>
                <th className="py-3.5 px-4 hidden sm:table-cell">วันแข่งขัน</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">สนาม / ผู้ประสานงาน</th>
                <th className="py-3.5 px-4 text-right">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dbeafe]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-[#677089]"
                  >
                    ไม่พบรายการแข่งขันที่ตรงกับเงื่อนไข
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#f0f9ff]/60">
                    <td className="py-3.5 px-4">
                      <div className="text-xs font-mono text-[#0284c7] font-semibold">
                        {item.code} · {item.subjectGroup}
                      </div>
                      <div className="font-semibold text-[#0a2463]">
                        {item.title}
                      </div>
                      {item.attachmentUrl && (
                        <div className="mt-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] text-[#0369a1] px-2 py-0.5 text-[11px] font-semibold">
                            <Paperclip className="w-3 h-3" />
                            มีไฟล์เกณฑ์/เอกสารแนบ
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-[#677089] sm:hidden mt-0.5">
                        {item.competitionDate} · {item.venue.shortName}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block rounded-full bg-[#e0f2fe] text-[#1d4ed8] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                        {COMPETITION_TYPE_LABELS[item.type]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell whitespace-nowrap">
                      {item.level}
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell whitespace-nowrap">
                      {item.competitionDate}
                    </td>
                    <td className="py-3.5 px-4 hidden lg:table-cell">
                      <div className="font-medium text-[#0a2463]">
                        {item.venue.name}
                      </div>
                      <div className="text-xs text-[#677089]">
                        {item.coordinatorName} ({item.coordinatorPhone})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className="inline-flex items-center gap-1 rounded-[10px] border border-[#1d4ed8] text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        <Info className="w-3.5 h-3.5" />
                        ดูข้อมูล
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Competition Detail Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="animate-fade-in fixed inset-0 z-50 bg-[#0a2463]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDetailItem(null)}
        >
          <div
            className="animate-scale-in w-full max-w-2xl rounded-2xl bg-white border border-[#dbeafe] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#041234] via-[#0f3896] to-[#0284c7] text-white px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#7dd3fc] font-semibold">
                  {detailItem.code} · {COMPETITION_TYPE_LABELS[detailItem.type]} ·{" "}
                  {detailItem.level}
                </div>
                <h3 className="font-head font-semibold text-lg mt-0.5">
                  {detailItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {/* 3-Step Timeline */}
              <div>
                <div className="font-head font-semibold text-[#0a2463] mb-2">
                  กำหนดการประจำวันแข่งขัน ({detailItem.competitionDate})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#f0f9ff] p-3">
                    <div className="text-xs text-[#677089]">1. รายงานตัว</div>
                    <div className="font-semibold text-[#0a2463] mt-0.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#0284c7]" />
                      {detailItem.registrationTime}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#f0f9ff] p-3">
                    <div className="text-xs text-[#677089]">2. ชี้แจงกติกา</div>
                    <div className="font-semibold text-[#0a2463] mt-0.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#0284c7]" />
                      {detailItem.briefingTime}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#e0f2fe] p-3 border border-[#38bdf8]/40">
                    <div className="text-xs text-[#0369a1] font-semibold">
                      3. เวลาแข่งขัน
                    </div>
                    <div className="font-semibold text-[#0a2463] mt-0.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1d4ed8]" />
                      {detailItem.competitionTime}
                    </div>
                  </div>
                </div>
              </div>

              {/* Venue & Room */}
              <div className="rounded-xl border border-[#dbeafe] p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#677089]">สนามแข่งขัน & ห้องสอบ</div>
                    <div className="font-semibold text-[#0a2463] flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-4 h-4 text-[#0284c7]" />
                      {detailItem.venue.name}
                    </div>
                    <div className="text-xs text-[#677089] mt-0.5">
                      {detailItem.room}
                    </div>
                  </div>
                  <a
                    href={detailItem.venue.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#e0f2fe] text-[#1d4ed8] px-3 py-1.5 text-xs font-semibold hover:bg-[#1d4ed8] hover:text-white transition-colors"
                  >
                    แผนที่ <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Coordinators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#dbeafe] p-3.5">
                  <div className="text-xs text-[#677089]">ผู้ประสานงานสนาม</div>
                  <div className="font-semibold text-[#0a2463] mt-1 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#1d4ed8]" />
                    {detailItem.coordinatorName}
                  </div>
                  <a
                    href={`tel:${detailItem.coordinatorPhone.replace(/[^0-9]/g, "")}`}
                    className="text-xs text-[#0284c7] font-semibold inline-flex items-center gap-1 mt-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {detailItem.coordinatorPhone}
                  </a>
                </div>
                <div className="rounded-xl border border-[#dbeafe] p-3.5">
                  <div className="text-xs text-[#677089]">ประธานกรรมการดำเนินงาน</div>
                  <div className="font-semibold text-[#0a2463] mt-1">
                    {detailItem.committeeChair}
                  </div>
                </div>
              </div>
              {detailItem.attachmentUrl && (
                <AttachmentBox
                  url={detailItem.attachmentUrl}
                  name={detailItem.attachmentName}
                  title="ไฟล์เกณฑ์การแข่งขัน / เอกสารแนบ"
                  compact
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
