import { Download, ExternalLink, FileText } from "lucide-react";
import { getDownloadHref, isOpenInNewTab } from "@/lib/files";

export function AttachmentBox({
  url,
  name,
  title = "เอกสารแนบ",
  compact = false,
}: {
  url: string;
  name?: string | null;
  title?: string;
  compact?: boolean;
}) {
  const openInNewTab = isOpenInNewTab(url);
  const downloadHref = getDownloadHref(url);
  const displayName = name?.trim() || "เอกสารประกอบ";

  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-tint-50)]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        compact ? "p-3.5" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[var(--bg-tint-100)] text-[var(--brand-600)] flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--brand-600)]">
            {title}
          </div>
          <div className="font-semibold text-sm text-[var(--brand-900)] truncate mt-0.5">
            {displayName}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href={url}
          target={openInNewTab ? "_blank" : undefined}
          rel={openInNewTab ? "noopener noreferrer" : undefined}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] bg-white px-3.5 py-2 text-xs font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          เปิดดู
        </a>
        <a
          href={downloadHref}
          target={openInNewTab && !downloadHref.startsWith("/api/") ? "_blank" : undefined}
          rel={openInNewTab && !downloadHref.startsWith("/api/") ? "noopener noreferrer" : undefined}
          download
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          ดาวน์โหลด
        </a>
      </div>
    </div>
  );
}
