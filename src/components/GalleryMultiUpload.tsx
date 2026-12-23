"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, ImagePlus, Link2, Loader2, Upload } from "lucide-react";

export function GalleryMultiUpload({
  albumId,
  onBulkSave,
  onAddByUrl,
}: {
  albumId: number;
  onBulkSave: (
    albumId: number,
    items: Array<{ title: string; imageUrl: string }>
  ) => Promise<void>;
  onAddByUrl: (formData: FormData) => Promise<void>;
}) {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [addingUrl, setAddingUrl] = useState(false);

  async function uploadFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    setUploading(true);
    setError(null);
    setStatus(null);

    const uploadedItems: Array<{ title: string; imageUrl: string }> = [];
    const failedNames: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(`กำลังอัปโหลดรูปที่ ${i + 1} / ${files.length}: ${file.name}`);

      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload-file", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok || !data.url) {
          throw new Error(data.error || "อัปโหลดไม่สำเร็จ");
        }
        const cleanTitle =
          file.name.replace(/\.[^/.]+$/, "").trim() || "ภาพกิจกรรม";
        uploadedItems.push({ title: cleanTitle, imageUrl: data.url });
      } catch {
        failedNames.push(file.name);
      }
    }

    try {
      if (uploadedItems.length > 0) {
        setProgress("กำลังบันทึกรูปภาพเข้าอัลบั้ม...");
        await onBulkSave(albumId, uploadedItems);
        setStatus(`เพิ่มรูปภาพเข้าอัลบั้มสำเร็จ ${uploadedItems.length} รูป`);
        router.refresh();
      }
      if (failedNames.length > 0) {
        setError(
          `อัปโหลดไม่สำเร็จ ${failedNames.length} ไฟล์ (${failedNames.join(", ")}) — ตรวจสอบว่าเป็นไฟล์ภาพขนาดไม่เกิน 4 MB`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกรูปไม่สำเร็จ");
    } finally {
      setUploading(false);
      setProgress(null);
    }
  }

  async function handleUrlSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setAddingUrl(true);
    setError(null);
    setStatus(null);

    try {
      const fd = new FormData();
      fd.append("albumId", String(albumId));
      fd.append("imageUrl", urlInput.trim());
      fd.append("title", titleInput.trim() || "ภาพกิจกรรม");
      await onAddByUrl(fd);
      setUrlInput("");
      setTitleInput("");
      setStatus("เพิ่มรูปภาพจากลิงก์เรียบร้อยแล้ว");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เพิ่มรูปไม่สำเร็จ");
    } finally {
      setAddingUrl(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint-50)]/60 p-4 space-y-3">
      <div className="text-xs font-semibold text-[var(--brand-900)] flex items-center gap-1.5">
        <ImagePlus className="w-4 h-4 text-[var(--brand-600)]" />
        <span>เพิ่มรูปภาพเข้าอัลบั้มนี้</span>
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
          void uploadFiles(e.dataTransfer.files);
        }}
        className={`block rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
          dragging
            ? "border-[var(--brand-600)] bg-[var(--bg-tint-100)]/60"
            : "border-[var(--border-accent)] hover:border-[var(--brand-600)] bg-white"
        }`}
      >
        <input
          type="file"
          multiple
          disabled={uploading}
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const files = e.target.files;
            void uploadFiles(files).then(() => {
              e.target.value = "";
            });
          }}
        />
        {uploading ? (
          <Loader2 className="w-6 h-6 text-[var(--brand-600)] animate-spin mx-auto mb-1.5" />
        ) : (
          <Upload className="w-6 h-6 text-[var(--brand-600)] mx-auto mb-1.5" />
        )}
        <div className="text-xs font-semibold text-[var(--brand-900)]">
          {progress || "คลิกเลือกหรือลากไฟล์รูปภาพมาวาง (เลือกได้หลายรูปพร้อมกัน)"}
        </div>
        <div className="text-[11px] text-[var(--muted)] mt-0.5">
          รองรับ PNG, JPG, WebP, GIF ขนาดไม่เกิน 4 MB ต่อรูป
        </div>
      </label>

      <form onSubmit={handleUrlSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          type="text"
          value={titleInput}
          onChange={(e) => setTitleInput(e.target.value)}
          placeholder="คำบรรยายภาพ (ไม่บังคับ)"
          className="sm:col-span-4 rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs"
        />
        <div className="sm:col-span-6 relative">
          <Link2 className="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="หรือวาง URL รูปภาพ (/images/... หรือ https://...)"
            className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white pl-8 pr-3 py-1.5 text-xs font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={addingUrl}
          className="sm:col-span-2 rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] disabled:opacity-50 text-white font-semibold px-3 py-1.5 text-xs"
        >
          {addingUrl ? "กำลังเพิ่ม..." : "เพิ่มจาก URL"}
        </button>
      </form>

      {status && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{status}</span>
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
