"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import type { ParsedExcelResult } from "@/lib/excel-importer";
import { COMPETITION_TYPE_LABELS } from "@/lib/labels";

export function ExcelImportClient({
  currentVenueCount,
  currentCompCount,
}: {
  currentVenueCount: number;
  currentCompCount: number;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [mode, setMode] = useState<"replace" | "upsert">("replace");
  const [updateSiteSettings, setUpdateSiteSettings] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ParsedExcelResult | null>(null);
  const [importedResult, setImportedResult] = useState<{
    venuesCount: number;
    competitionsCount: number;
    createdCount: number;
    updatedCount: number;
  } | null>(null);

  async function handlePreview(selectedFile?: File | null) {
    const target = selectedFile ?? file;
    if (!target) {
      setError("กรุณาเลือกไฟล์ Excel (.xlsx หรือ .xls) ก่อน");
      return;
    }

    setLoading(true);
    setError(null);
    setImportedResult(null);

    try {
      const fd = new FormData();
      fd.append("file", target);
      fd.append("action", "preview");

      const res = await fetch("/api/admin/import-excel", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "ไม่สามารถอ่านไฟล์ Excel ได้");
      }
      setPreview(data.parsed);
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("action", "import");
      fd.append("mode", mode);
      fd.append("updateSiteSettings", String(updateSiteSettings));

      const res = await fetch("/api/admin/import-excel", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "นำเข้าข้อมูลไม่สำเร็จ");
      }
      setImportedResult(data.imported);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  const proCount =
    preview?.competitions.filter((c) => c.type === "PROFESSIONAL").length ?? 0;
  const basicCount =
    preview?.competitions.filter((c) => c.type === "BASIC").length ?? 0;
  const shortCount =
    preview?.competitions.filter((c) => c.type === "SHORT_COURSE").length ?? 0;

  return (
    <div className="space-y-6">
      {/* Current DB Summary + Export */}
      <div className="rounded-2xl bg-white border border-[#e6e3d9] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm text-[#1f2433]">
          ข้อมูลปัจจุบันในระบบ:{" "}
          <strong className="text-[#450a0a]">{currentCompCount}</strong>{" "}
          รายการแข่งขัน ·{" "}
          <strong className="text-[#450a0a]">{currentVenueCount}</strong>{" "}
          สนามแข่งขัน
        </div>
        <a
          href="/api/admin/export-excel"
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#991b1b] text-[#991b1b] hover:bg-[#fee2e2] font-semibold px-4 py-2 text-xs sm:text-sm"
        >
          <Download className="w-4 h-4" />
          ดาวน์โหลดข้อมูลปัจจุบันเป็น Excel (.xlsx)
        </a>
      </div>

      {/* Upload Box */}
      <div className="rounded-2xl bg-white border border-[#e6e3d9] p-6 shadow-sm space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#fdf4e1] text-[#c98d16] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-head font-semibold text-lg text-[#450a0a]">
              อัปโหลดไฟล์ Excel ตารางสถานที่และรายการแข่งขัน
            </h2>
            <p className="text-xs text-[#677089] mt-0.5">
              รองรับทั้งไฟล์ตารางเจ้าภาพระดับชาติ (รูปแบบ 15 คอลัมน์หลายบรรทัด)
              และไฟล์ตารางแบนที่ได้จากการส่งออก (.xlsx / .xls)
            </p>
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0] ?? null;
            if (f) {
              setFile(f);
              void handlePreview(f);
            }
          }}
          className={`block rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? "border-[#991b1b] bg-[#fee2e2]/40"
              : "border-[#cbd5e1] hover:border-[#991b1b] bg-[#f8fafc]"
          }`}
        >
          <input
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              e.target.value = "";
              setFile(f);
              if (f) void handlePreview(f);
            }}
          />
          <Upload className="w-8 h-8 text-[#991b1b] mx-auto mb-2" />
          <div className="font-semibold text-sm text-[#450a0a]">
            {file ? file.name : "คลิกเพื่อเลือก หรือลากไฟล์ Excel (.xlsx / .xls) มาวางที่นี่"}
          </div>
          <div className="text-xs text-[#677089] mt-1">
            {file
              ? `ขนาด ${(file.size / 1024).toFixed(1)} KB`
              : "ระบบจะอ่านและแสดงตัวอย่างข้อมูลให้ตรวจสอบก่อนบันทึกลงฐานข้อมูล"}
          </div>
        </label>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="rounded-xl border border-[#e6e3d9] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#450a0a]">
              รูปแบบการนำเข้าข้อมูล
            </div>
            <label className="flex items-start gap-2 text-xs text-[#1f2433] cursor-pointer">
              <input
                type="radio"
                name="mode"
                value="replace"
                checked={mode === "replace"}
                onChange={() => setMode("replace")}
                className="mt-0.5"
              />
              <span>
                <strong>แทนที่ทั้งหมด (แนะนำสำหรับอัปโหลดตารางใหม่)</strong> —
                ล้างรายการแข่งขันและสนามเดิม แล้วใช้ข้อมูลจากไฟล์ Excel นี้ทั้งหมด
              </span>
            </label>
            <label className="flex items-start gap-2 text-xs text-[#1f2433] cursor-pointer">
              <input
                type="radio"
                name="mode"
                value="upsert"
                checked={mode === "upsert"}
                onChange={() => setMode("upsert")}
                className="mt-0.5"
              />
              <span>
                <strong>เพิ่ม/อัปเดตตามรหัส (Upsert)</strong> —
                เก็บรายการเดิมไว้ และอัปเดตรายการที่รหัสตรงกันหรือเพิ่มรายการใหม่
              </span>
            </label>
          </div>

          <div className="rounded-xl border border-[#e6e3d9] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#450a0a]">
              การอัปเดตข้อความหน้าแรก
            </div>
            <label className="flex items-start gap-2 text-xs text-[#1f2433] cursor-pointer">
              <input
                type="checkbox"
                checked={updateSiteSettings}
                onChange={(e) => setUpdateSiteSettings(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                อัปเดตชื่อกิจกรรมหลัก, ช่วงวันที่จัดงาน และจังหวัด/สนามหลัก
                จากส่วนหัวของไฟล์ Excel (หากตรวจพบในไฟล์)
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handlePreview()}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#991b1b] text-[#991b1b] hover:bg-[#fee2e2] disabled:opacity-50 font-semibold px-4 py-2 text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            ตรวจสอบไฟล์อีกครั้ง
          </button>

          {preview && preview.competitions.length > 0 && (
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleImport()}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#e3a72f] hover:bg-[#c98d16] text-[#450a0a] disabled:opacity-50 font-semibold px-5 py-2 text-sm shadow-sm"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              ยืนยันนำเข้าข้อมูล ({preview.competitions.length} รายการ)
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {importedResult && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 space-y-2">
            <div className="font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              นำเข้าข้อมูลจาก Excel เรียบร้อยแล้ว!
            </div>
            <div className="text-xs">
              บันทึกสนามแข่งขัน {importedResult.venuesCount} แห่ง · รายการแข่งขัน{" "}
              {importedResult.competitionsCount} รายการ (เพิ่มใหม่{" "}
              {importedResult.createdCount}, อัปเดต {importedResult.updatedCount})
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/competitions"
                className="text-xs font-semibold text-[#991b1b] underline"
              >
                ดูหน้าสาธารณะ: รายการแข่งขัน →
              </Link>
              <Link
                href="/venues"
                className="text-xs font-semibold text-[#991b1b] underline"
              >
                ดูหน้าสาธารณะ: สนามแข่งขัน →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="rounded-2xl bg-white border border-[#e6e3d9] p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-head font-semibold text-lg text-[#450a0a]">
                ตัวอย่างข้อมูลที่อ่านได้จากชีต &ldquo;{preview.sheetName}&rdquo;
              </h3>
              {preview.meta.eventTitle && (
                <p className="text-xs text-[#677089] mt-0.5">
                  {preview.meta.eventTitle} · {preview.meta.dateRangeText}{" "}
                  {preview.meta.province}
                </p>
              )}
            </div>
            <span className="rounded-full bg-[#fee2e2] text-[#991b1b] px-3 py-1 text-xs font-semibold">
              {preview.format === "HIERARCHICAL_NATIONAL"
                ? "รูปแบบตาราง อวท. ระดับชาติ"
                : "รูปแบบตารางแบน"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "ทั้งหมด", val: preview.competitions.length },
              { label: "สนามแข่งขัน", val: preview.venues.length },
              { label: "ทักษะวิชาชีพ", val: proCount },
              { label: "ทักษะพื้นฐาน", val: basicCount },
              { label: "ทักษะระยะสั้น", val: shortCount },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl bg-[#fef2f2] border border-[#e6e3d9] p-3"
              >
                <div className="text-[11px] text-[#677089]">{s.label}</div>
                <div className="font-head font-bold text-xl text-[#450a0a]">
                  {s.val}
                </div>
              </div>
            ))}
          </div>

          {preview.warnings.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
              {preview.warnings.join(" · ")}
            </div>
          )}

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto border border-[#e6e3d9] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#450a0a] text-white font-head">
                <tr>
                  <th className="py-2.5 px-3">รหัส</th>
                  <th className="py-2.5 px-3">รายการแข่งขัน</th>
                  <th className="py-2.5 px-3">ประเภท / ระดับ</th>
                  <th className="py-2.5 px-3">กลุ่มวิชา</th>
                  <th className="py-2.5 px-3">สนาม / ห้อง</th>
                  <th className="py-2.5 px-3">ผู้ประสานงาน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e3d9]">
                {preview.competitions.map((c) => (
                  <tr key={c.code} className="hover:bg-[#fef2f2]/60">
                    <td className="py-2 px-3 font-mono font-bold text-[#c98d16] whitespace-nowrap">
                      {c.code}
                    </td>
                    <td className="py-2 px-3 font-medium text-[#450a0a]">
                      {c.title}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {COMPETITION_TYPE_LABELS[c.type]} · {c.level}
                    </td>
                    <td className="py-2 px-3 text-[#677089]">{c.subjectGroup}</td>
                    <td className="py-2 px-3">
                      <div className="font-medium text-[#450a0a]">
                        {c.venueName}
                      </div>
                      <div className="text-[11px] text-[#677089]">{c.room}</div>
                    </td>
                    <td className="py-2 px-3 text-[#677089]">
                      <div>{c.coordinatorName}</div>
                      <div>{c.coordinatorPhone}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
