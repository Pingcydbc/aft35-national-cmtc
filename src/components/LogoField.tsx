"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, RotateCcw, Upload } from "lucide-react";

const DEFAULT_LOGO = "/images/aft35-logo.png";

async function fileToOptimizedUploadFile(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("อ่านไฟล์รูปภาพไม่สำเร็จ"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ไฟล์รูปภาพไม่ถูกต้อง"));
      img.onload = () => {
        const maxSide = 512;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const isTransparentType =
          file.type === "image/png" || file.type === "image/webp";
        const outType = isTransparentType ? "image/png" : "image/jpeg";
        const ext = isTransparentType ? "png" : "jpg";
        const baseName = file.name.replace(/\.[^/.]+$/, "") || "logo";

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(new File([blob], `${baseName}.${ext}`, { type: outType }));
          },
          outType,
          0.9
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function LogoField({
  name,
  label,
  hint,
  initialValue,
}: {
  name: string;
  label: string;
  hint: string;
  initialValue: string;
}) {
  const [value, setValue] = useState(initialValue || DEFAULT_LOGO);
  const [uploading, setUploading] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setJustUploaded(false);

    if (file.size > 10 * 1024 * 1024) {
      setError("ไฟล์ใหญ่เกิน 10 MB กรุณาเลือกไฟล์ขนาดเล็กลง");
      return;
    }

    if (file.type === "image/svg+xml") {
      if (file.size > 256 * 1024) {
        setError("ไฟล์ SVG ใหญ่เกิน 256 KB กรุณาใช้ไฟล์ SVG ขนาดเล็กลงหรือเป็น PNG/JPG");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setValue(String(reader.result || DEFAULT_LOGO));
        setJustUploaded(true);
      };
      reader.onerror = () => setError("อ่านไฟล์ SVG ไม่สำเร็จ");
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    try {
      const optimizedFile = await fileToOptimizedUploadFile(file);
      const fd = new FormData();
      fd.append("file", optimizedFile);

      const res = await fetch("/api/admin/upload-file", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "อัปโหลดโลโก้ไม่สำเร็จ");
      }

      setValue(data.url);
      setJustUploaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint-50)]/60 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Live Circular Preview */}
        <div className="w-20 h-20 rounded-full bg-[var(--brand-900)] border-2 border-[var(--accent-400)] overflow-hidden shrink-0 flex items-center justify-center shadow">
          <img
            src={value || DEFAULT_LOGO}
            alt={label}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 space-y-2 min-w-0">
          <div>
            <div className="text-xs font-semibold text-[var(--brand-900)]">{label}</div>
            <div className="text-[11px] text-[var(--muted)]">{hint}</div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-3 py-1.5 text-xs cursor-pointer">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {uploading ? "กำลังอัปโหลด..." : "เลือกรูปจากเครื่อง (PNG/JPG/SVG)"}
              </span>
              <input
                type="file"
                disabled={uploading}
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => void handleFileChange(e)}
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setValue(DEFAULT_LOGO);
                setJustUploaded(false);
                setError(null);
              }}
              className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-white hover:bg-gray-50 text-[var(--brand-900)] font-medium px-3 py-1.5 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ใช้รูปเริ่มต้น
            </button>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-[11px] text-[var(--muted)] mb-1">
          หรือวาง URL รูปภาพ (ระบบจะบันทึกค่านี้เมื่อกดปุ่มบันทึกด้านล่าง)
        </label>
        <input
          name={name}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setJustUploaded(false);
          }}
          placeholder="/images/aft35-logo.png หรือ https://..."
          className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-mono"
        />
      </div>

      {justUploaded && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>อัปโหลดรูปภาพเรียบร้อยแล้ว — กดปุ่มบันทึกการตั้งค่าเว็บทั้งหมดด้านล่างเพื่อใช้งาน</span>
        </div>
      )}

      {error && (
        <div className="text-xs font-semibold text-red-600">{error}</div>
      )}
    </div>
  );
}
