"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin, Phone, Search } from "lucide-react";
import { ACCOMMODATION_TYPE_LABELS } from "@/lib/labels";

export interface AccommodationDto {
  id: number;
  name: string;
  type: keyof typeof ACCOMMODATION_TYPE_LABELS;
  area: string;
  address: string;
  minPrice: number;
  maxPrice: number;
  phone: string;
  mapUrl: string;
  distanceNote: string | null;
}

export function AccommodationClient({
  items,
  initialArea,
}: {
  items: AccommodationDto[];
  initialArea?: string;
}) {
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedArea, setSelectedArea] = useState<string>(initialArea || "ALL");
  const [maxBudget, setMaxBudget] = useState<string>("ALL");
  const [query, setQuery] = useState<string>("");

  const areas = useMemo(
    () => Array.from(new Set(items.map((i) => i.area))),
    [items]
  );

  const stats = useMemo(() => {
    const prices = items.map((i) => i.minPrice).sort((a, b) => a - b);
    const minPrice = prices[0] ?? 0;
    const medianPrice = prices.length ? prices[Math.floor(prices.length / 2)] : 0;
    const cityCount = items.filter((i) => i.area === "ในเมือง").length;
    return { total: items.length, cityCount, minPrice, medianPrice };
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedType !== "ALL" && item.type !== selectedType) return false;
      if (selectedArea !== "ALL" && item.area !== selectedArea) return false;
      if (maxBudget !== "ALL" && item.minPrice > Number(maxBudget)) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [items, selectedType, selectedArea, maxBudget, query]);

  return (
    <div className="space-y-8">
      {/* 4 Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { num: stats.total, label: "ที่พักแนะนำทั้งหมด" },
          { num: stats.cityCount, label: "ในเขตตัวเมืองเชียงใหม่" },
          {
            num: `${stats.minPrice.toLocaleString("th-TH")} ฿`,
            label: "ราคาเริ่มต้นต่ำสุด",
          },
          {
            num: `${stats.medianPrice.toLocaleString("th-TH")} ฿`,
            label: "ราคากลางเริ่มต้น",
          },
        ].map((st, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-gradient-to-b from-white to-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-5 shadow-sm"
          >
            <div className="font-head font-bold text-2xl sm:text-3xl bg-gradient-to-r from-[var(--brand-900)] via-[var(--brand-600)] to-[var(--brand-500)] bg-clip-text text-transparent">
              {st.num}
            </div>
            <div className="text-xs sm:text-sm text-[var(--muted)] mt-1">
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[var(--bg-tint-50)] border border-[var(--border-subtle)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "ALL", label: `ทุกประเภท (${items.length})` },
              {
                key: "HOTEL",
                label: `โรงแรม (${items.filter((i) => i.type === "HOTEL").length})`,
              },
              {
                key: "RESORT",
                label: `รีสอร์ท (${items.filter((i) => i.type === "RESORT").length})`,
              },
              {
                key: "HOMESTAY",
                label: `โฮมสเตย์/เกสต์เฮาส์ (${items.filter((i) => i.type === "HOMESTAY").length
                  })`,
              },
            ].map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setSelectedType(pill.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${selectedType === pill.key
                  ? "bg-gradient-to-r from-[var(--brand-900)] to-[var(--brand-700)] text-white shadow-sm"
                  : "bg-white text-[#1f2433] border border-[var(--border-subtle)] hover:border-[var(--accent-400)]"
                  }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
          <Link
            href="/info/travel"
            className="text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
          >
            ข้อมูลการเดินทางมาจังหวัดเชียงใหม่ →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อที่พักหรือที่อยู่..."
              className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">ทุกโซนพื้นที่</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            className="rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">ทุกระดับราคา</option>
            <option value="500">ไม่เกิน 500 บาท</option>
            <option value="800">ไม่เกิน 800 บาท</option>
            <option value="1200">ไม่เกิน 1,200 บาท</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[var(--border-subtle)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-[var(--brand-950)] via-[var(--brand-800)] to-[var(--brand-500)] text-white font-head">
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">ชื่อที่พัก</th>
                <th className="py-3.5 px-4 hidden md:table-cell">โซน / ที่ตั้ง</th>
                <th className="py-3.5 px-4">ราคา (บาท)</th>
                <th className="py-3.5 px-4 hidden sm:table-cell">โทรศัพท์</th>
                <th className="py-3.5 px-4 text-right">แผนที่</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[var(--muted)]">
                    ไม่พบที่พักตามเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-tint-50)]/60">
                    <td className="py-3.5 px-4 text-[var(--muted)]">{idx + 1}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-600)] px-2 py-0.5 text-[11px] font-semibold mb-1">
                        {ACCOMMODATION_TYPE_LABELS[item.type]}
                      </span>
                      <div className="font-semibold text-[var(--brand-900)]">
                        {item.name}
                      </div>
                      {item.distanceNote && (
                        <div className="text-xs text-[var(--muted)]">
                          {item.distanceNote}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell">
                      <div className="font-medium text-[var(--brand-900)] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[var(--brand-500)]" />
                        {item.area}
                      </div>
                      <div className="text-xs text-[var(--muted)]">{item.address}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[var(--brand-600)] whitespace-nowrap">
                      {item.minPrice.toLocaleString("th-TH")} -{" "}
                      {item.maxPrice.toLocaleString("th-TH")}
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell whitespace-nowrap">
                      <a
                        href={`tel:${item.phone.replace(/[^0-9]/g, "")}`}
                        className="inline-flex items-center gap-1 text-[var(--brand-600)] hover:text-[var(--brand-500)] font-medium"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {item.phone}
                      </a>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={item.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--brand-600)] hover:text-white px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        แผนที่ <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
