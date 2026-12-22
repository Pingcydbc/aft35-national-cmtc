"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface GalleryPhotoItem {
  id: number;
  title: string;
  imageUrl: string;
}

export function LightboxGallery({
  photos,
  featuredFirst = false,
}: {
  photos: GalleryPhotoItem[];
  featuredFirst?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight")
        setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setActiveIndex((i) =>
          i === null ? null : (i - 1 + photos.length) % photos.length
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  return (
    <>
      <div
        className={`grid gap-2.5 ${
          featuredFirst
            ? "grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[170px]"
            : "grid-cols-2 md:grid-cols-4 auto-rows-[170px]"
        }`}
      >
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`group relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint-100)] text-left ${
              featuredFirst && idx === 0 ? "col-span-2 row-span-2" : ""
            }`}
          >
            <img
              src={photo.imageUrl}
              alt={photo.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--brand-900)]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <span className="text-white text-xs sm:text-sm font-medium line-clamp-2">
                {photo.title}
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeIndex !== null && photos[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="animate-fade-in fixed inset-0 z-50 bg-[var(--brand-900)]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="animate-scale-in relative max-w-4xl w-full bg-[var(--brand-700)] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="ปิดหน้าต่าง"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/50 text-white hover:bg-[var(--accent-400)] hover:text-[var(--brand-900)] flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-black/40 aspect-video flex items-center justify-center">
              <img
                src={photos[activeIndex].imageUrl}
                alt={photos[activeIndex].title}
                className="max-h-[75vh] w-auto object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="ภาพก่อนหน้า"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + photos.length) % photos.length
                      )
                    }
                    className="absolute left-3 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-[var(--accent-400)] hover:text-[var(--brand-900)] flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="ภาพถัดไป"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % photos.length)
                    }
                    className="absolute right-3 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-[var(--accent-400)] hover:text-[var(--brand-900)] flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between text-white text-sm">
              <span className="font-medium">{photos[activeIndex].title}</span>
              <span className="text-white/65">
                {activeIndex + 1} / {photos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
