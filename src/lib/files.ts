export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function detectFileTypeLabel(fileName: string, mimeType: string): string {
  const ext = fileName.split(".").pop()?.trim().toUpperCase();
  if (ext && ext.length <= 5) return ext;
  if (mimeType.includes("pdf")) return "PDF";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) return "XLSX";
  if (mimeType.includes("word")) return "DOCX";
  if (mimeType.includes("presentation") || mimeType.includes("powerpoint")) return "PPTX";
  if (mimeType.includes("zip")) return "ZIP";
  if (mimeType.startsWith("image/")) return "IMG";
  return "FILE";
}

export function isUploadedFileUrl(url?: string | null): boolean {
  return Boolean(url && url.startsWith("/api/files/"));
}

export function getDownloadHref(url: string): string {
  if (url.startsWith("/api/files/")) {
    return url.includes("?") ? `${url}&download=1` : `${url}?download=1`;
  }
  return url;
}

export function isOpenInNewTab(url?: string | null): boolean {
  if (!url) return false;
  return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/api/files/");
}
