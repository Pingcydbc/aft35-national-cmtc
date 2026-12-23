"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";

export interface ImagePreset {
  label: string;
  url: string;
}

export function ImageUploadField({
  name,
  initialValue = "",
  label = "รูปภาพ",
  compact = false,
  allowClear = true,
  presets = [],
  placeholder = "/api/files/... หรือ https://...",
}: {
  name: string;
  initialValue?: string | null;
  label?: string;
  compact?: boolean;
  allowClear?: boolean;
  presets?: ImagePreset[];
  placeholder?: string;
}) {
  const [value, setValue] = useState(initialValue || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justUploaded, setJustUploaded] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setError(null);
    setJustUploaded(false);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("/api/admin/upload-file", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "อัปโหลดรูปภาพไม่สำเร็จ");
      }

      setValue(data.url);
      setJustUploaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดรูปภาพไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint-50)]/60 ${
        compact ? "p-3 space-y-2.5" : "p-4 space-y-3"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        <div
          className={`${
            compact ? "w-28 h-16" : "w-36 h-24"
          } rounded-xl border border-[var(--border-subtle)] bg-white overflow-hidden shrink-0 flex items-center justify-center`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[var(--brand-900)] via-[var(--brand-700)] to-[var(--brand-500)] text-white/90 flex flex-col items-center justify-center gap-1 px-2 text-center">
              <ImageIcon className="w-4 h-4 text-[var(--accent-200)]" />
              <span className="text-[10px] leading-tight">ไม่มีรูป (ใช้การ์ดสีธีม)</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--brand-900)]">
              {label}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-3 py-1.5 text-xs cursor-pointer transition-colors">
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูป (ไม่เกิน 4 MB)"}</span>
                <input
                  type="file"
                  disabled={uploading}
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => void handleFileSelect(e)}
                />
              </label>

              {allowClear && value && (
                <button
                  type="button"
                  onClick={() => {
                    setValue("");
                    setJustUploaded(false);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-[10px] border border-red-200 bg-white text-red-600 hover:bg-red-50 font-medium px-2.5 py-1.5 text-xs"
                >
                  <Trash2 className="w-3 h-3" />
                  ล้างรูป
                </button>
              )}
            </div>
          </div>

          <input
            name={name}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setJustUploaded(false);
            }}
            placeholder={placeholder}
            className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-mono"
          />

          {presets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--muted)]">รูปสำเร็จรูป:</span>
              {presets.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    setValue(preset.url);
                    setJustUploaded(false);
                    setError(null);
                  }}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                    value === preset.url
                      ? "bg-[var(--brand-900)] text-white border-[var(--brand-900)]"
                      : "bg-white text-[var(--brand-900)] border-[var(--border-subtle)] hover:bg-[var(--bg-tint-100)]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {justUploaded && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>อัปโหลดรูปภาพเรียบร้อยแล้ว — กดปุ่มบันทึกเพื่อใช้งาน</span>
        </div>
      )}

      {error && (
        <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
          {error}
        </div>
      )}
    </div>
  );
}
