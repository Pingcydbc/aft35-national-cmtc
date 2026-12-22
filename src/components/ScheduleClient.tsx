"use client";

import { useMemo, useState } from "react";
import { Calendar, Clock, MapPin, Printer, Star } from "lucide-react";
import { SCHEDULE_CATEGORY_LABELS } from "@/lib/labels";

export interface ScheduleItemDto {
  id: number;
  dayIndex: number;
  dayLabel: string;
  dateText: string;
  timeRange: string;
  title: string;
  category: keyof typeof SCHEDULE_CATEGORY_LABELS;
  venueName: string;
  room: string | null;
  isHighlight: boolean;
}

const CAT_BADGE_CLASS: Record<keyof typeof SCHEDULE_CATEGORY_LABELS, string> = {
  CEREMONY: "bg-gradient-to-r from-[var(--brand-900)] to-[var(--brand-700)] text-[var(--accent-200)]",
  COMPETITION: "bg-[var(--bg-tint-100)] text-[var(--brand-800)]",
  MEETING: "bg-[var(--border-subtle)] text-[var(--accent-600)]",
  ACTIVITY: "bg-[var(--bg-tint-100)] text-[var(--brand-600)]",
  OTHER: "bg-gray-100 text-gray-700",
};

export function ScheduleClient({ items }: { items: ScheduleItemDto[] }) {
  const days = useMemo(() => {
    const map = new Map<number, { dayIndex: number; dayLabel: string; dateText: string }>();
    for (const item of items) {
      if (!map.has(item.dayIndex)) {
        map.set(item.dayIndex, {
          dayIndex: item.dayIndex,
          dayLabel: item.dayLabel,
          dateText: item.dateText,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.dayIndex - b.dayIndex);
  }, [items]);

  const [activeDay, setActiveDay] = useState<number>(days[0]?.dayIndex ?? 1);
  const filtered = items.filter((i) => i.dayIndex === activeDay);

  return (
    <div className="space-y-8">
      {/* Legend + Print */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            Object.keys(SCHEDULE_CATEGORY_LABELS) as Array<
              keyof typeof SCHEDULE_CATEGORY_LABELS
            >
          ).map((cat) => (
            <span
              key={cat}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${CAT_BADGE_CLASS[cat]}`}
            >
              {SCHEDULE_CATEGORY_LABELS[cat]}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold px-4 py-2 text-sm"
        >
          <Printer className="w-4 h-4" />
          พิมพ์กำหนดการ
        </button>
      </div>

      {/* Day Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {days.map((d) => (
          <button
            key={d.dayIndex}
            type="button"
            onClick={() => setActiveDay(d.dayIndex)}
            className={`rounded-xl p-3 text-left border transition-all ${
              activeDay === d.dayIndex
                ? "bg-gradient-to-br from-[var(--brand-900)] via-[var(--brand-700)] to-[var(--brand-500)] text-white border-[var(--accent-400)]/50 shadow-[0_12px_24px_-12px_rgba(14,165,233,0.5)]"
                : "bg-white text-[var(--brand-900)] border-[var(--border-subtle)] hover:border-[var(--accent-400)] hover:bg-[var(--bg-tint-50)]"
            }`}
          >
            <div
              className={`text-xs font-semibold ${
                activeDay === d.dayIndex ? "text-[var(--accent-300)]" : "text-[var(--brand-500)]"
              }`}
            >
              {d.dayLabel}
            </div>
            <div className="text-xs mt-0.5 opacity-85">{d.dateText}</div>
          </button>
        ))}
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-10 text-center text-[var(--muted)]">
          ยังไม่มีข้อมูลกำหนดการในระบบ
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="animate-fade-up card-lift rounded-2xl bg-white border border-[var(--border-subtle)] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-600)]">
                    <Clock className="w-4 h-4 text-[var(--brand-500)]" />
                    {item.timeRange}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      CAT_BADGE_CLASS[item.category]
                    }`}
                  >
                    {SCHEDULE_CATEGORY_LABELS[item.category]}
                  </span>
                  {item.isHighlight && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-tint-100)] text-[var(--accent-600)] px-2.5 py-0.5 text-xs font-semibold">
                      <Star className="w-3 h-3 fill-current" /> ไฮไลต์
                    </span>
                  )}
                </div>
                <h3 className="font-head font-semibold text-lg text-[var(--brand-900)]">
                  {item.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[var(--brand-500)]" />
                    {item.venueName}
                  </span>
                  {item.room && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                      {item.room}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
