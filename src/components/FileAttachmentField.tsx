"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Paperclip,
  Trash2,
  Upload,
} from "lucide-react";

export function FileAttachmentField({
  urlName = "attachmentUrl",
  fileNameField = "attachmentName",
  withDocumentMeta = false,
  initialUrl = "",
  initialFileName = "",
  initialFileType = "PDF",
  initialFileSize = "1.0 MB",
  label = "แนบไฟล์เอกสารให้ดาวน์โหลด (PDF, Word, Excel, PowerPoint, ZIP, รูปภาพ)",
  compact = false,
}: {
  urlName?: string;
  fileNameField?: string;
  withDocumentMeta?: boolean;
  initialUrl?: string | null;
  initialFileName?: string | null;
  initialFileType?: string | null;
  initialFileSize?: string | null;
  label?: string;
  compact?: boolean;
}) {
  const [url, setUrl] = useState(initialUrl || "");
  const [fileName, setFileName] = useState(initialFileName || "");
  const [fileType, setFileType] = useState(initialFileType || "PDF");
  const [fileSize, setFileSize] = useState(initialFileSize || "1.0 MB");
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
        throw new Error(data.error || "อัปโหลดไฟล์ไม่สำเร็จ");
      }

      setUrl(data.url);
      setFileName(data.fileName);
      setFileType(data.fileType);
      setFileSize(data.fileSize);
      setJustUploaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดไฟล์ไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint-50)]/60 ${
        compact ? "p-3 space-y-2" : "p-4 space-y-3"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-900)]">
          <Paperclip className="w-3.5 h-3.5 text-[var(--brand-600)]" />
          <span>{label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-3 py-1.5 text-xs cursor-pointer transition-colors">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? "กำลังอัปโหลด..." : "อัปโหลดไฟล์ (ไม่เกิน 4 MB)"}</span>
            <input
              type="file"
              disabled={uploading}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.txt,.csv,.png,.jpg,.jpeg,.webp,.gif"
              className="hidden"
              onChange={(e) => void handleFileSelect(e)}
            />
          </label>

          {url && (
            <>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--brand-600)] bg-white text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold px-2.5 py-1.5 text-xs"
              >
                <ExternalLink className="w-3 h-3" />
                เปิดดูไฟล์
              </a>
              <button
                type="button"
                onClick={() => {
                  setUrl("");
                  setFileName("");
                  setJustUploaded(false);
                  setError(null);
                }}
                className="inline-flex items-center gap-1 rounded-[10px] border border-red-200 bg-white text-red-600 hover:bg-red-50 font-medium px-2.5 py-1.5 text-xs"
              >
                <Trash2 className="w-3 h-3" />
                ล้างไฟล์แนบ
              </button>
            </>
          )}
        </div>
      </div>

      {justUploaded && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            อัปโหลด &ldquo;{fileName}&rdquo; ({fileSize}) สำเร็จ — กดปุ่มบันทึกฟอร์มเพื่อใช้งาน
          </span>
        </div>
      )}

      {error && (
        <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {fileNameField && (
          <div>
            <label className="block text-[11px] text-[var(--muted)] mb-0.5">
              ชื่อไฟล์ที่แสดง (ถ้าว่างจะใช้ชื่ออัตโนมัติ)
            </label>
            <div className="relative">
              <FileText className="w-3.5 h-3.5 text-[var(--muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                name={fileNameField}
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="เช่น เกณฑ์การแข่งขัน.pdf"
                className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white pl-8 pr-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        )}

        <div className={fileNameField ? "sm:col-span-1 lg:col-span-2" : "sm:col-span-2 lg:col-span-3"}>
          <label className="block text-[11px] text-[var(--muted)] mb-0.5">
            ลิงก์ไฟล์ (ระบบกรอกให้อัตโนมัติหลังอัปโหลด หรือวางลิงก์ Google Drive)
          </label>
          <input
            name={urlName}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/api/files/... หรือ https://drive.google.com/..."
            className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-mono"
          />
        </div>

        {withDocumentMeta && (
          <>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-0.5">
                ประเภทไฟล์ (เช่น PDF, XLSX, DOCX)
              </label>
              <input
                name="fileType"
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--muted)] mb-0.5">
                ขนาดไฟล์ (เช่น 1.2 MB)
              </label>
              <input
                name="fileSize"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
