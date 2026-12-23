import Link from "next/link";
import { Image as ImageIcon, Pencil, Star, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/AdminForm";
import { GalleryMultiUpload } from "@/components/GalleryMultiUpload";
import { ImageUploadField } from "@/components/ImageUploadField";
import {
  addAlbumPhotoAction,
  addAlbumPhotosBulkAction,
  createAlbumAction,
  deleteAlbumAction,
  deleteAlbumPhotoAction,
  setAlbumCoverAction,
  updateAlbumAction,
  updateAlbumPhotoAction,
} from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const GALLERY_COVER_PRESETS = [
  { label: "อัตลักษณ์ 35", url: "/images/gallery-1.svg" },
  { label: "ต้อนรับเชียงใหม่", url: "/images/gallery-2.svg" },
  { label: "เจ้าภาพเชียงใหม่", url: "/images/opening-venue.svg" },
  { label: "เสื้อโปโล", url: "/images/shop-polo-advisor.jpg" },
];

export default async function AdminGalleryPage() {
  const albums = await prisma.album
    .findMany({
      include: {
        photos: {
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        },
      },
      orderBy: { id: "desc" },
    })
    .catch(() => []);

  const totalPhotos = albums.reduce((sum, a) => sum + a.photos.length, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
            จัดการภาพกิจกรรม ({albums.length} อัลบั้ม · {totalPhotos} ภาพ)
          </h1>
          <p className="text-sm text-[var(--muted)]">
            เพิ่ม แก้ไข ลบอัลบั้ม อัปโหลดหลายรูปพร้อมกัน เปลี่ยนรูปปก และเรียงลำดับภาพหน้าแรก
          </p>
        </div>
        <Link
          href="/gallery"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--brand-600)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-100)] font-semibold px-4 py-2 text-xs sm:text-sm self-start"
        >
          <ImageIcon className="w-4 h-4" />
          ดูหน้าภาพกิจกรรมสาธารณะ
        </Link>
      </div>

      {/* Create Album */}
      <AdminForm
        action={createAlbumAction}
        successMessage="สร้างอัลบั้มใหม่เรียบร้อยแล้ว"
        className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
      >
        <h2 className="font-head font-semibold text-lg text-[var(--brand-900)]">
          สร้างอัลบั้มภาพกิจกรรมใหม่
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">
              ชื่ออัลบั้ม *
            </label>
            <input
              required
              name="title"
              placeholder="เช่น พิธีเปิดงาน อวท. ระดับชาติ ครั้งที่ 35"
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">หมวดหมู่</label>
            <input
              name="category"
              defaultValue="บรรยากาศกิจกรรม"
              placeholder="หมวดหมู่"
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              ช่วงวันที่ / เดือน
            </label>
            <input
              name="eventDate"
              defaultValue="ก.พ. 2570"
              placeholder="ก.พ. 2570"
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          name="coverUrl"
          initialValue="/images/gallery-1.svg"
          label="รูปหน้าปกอัลบั้ม (อัปโหลดหรือเลือกรูปสำเร็จรูป)"
          allowClear={false}
          presets={GALLERY_COVER_PRESETS}
        />

        <div>
          <button
            type="submit"
            className="rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold px-5 py-2 text-sm"
          >
            สร้างอัลบั้ม
          </button>
        </div>
      </AdminForm>

      {/* Album List */}
      {albums.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-10 text-center text-[var(--muted)]">
          ยังไม่มีอัลบั้มภาพกิจกรรม
        </div>
      ) : (
        <div className="space-y-6">
          {albums.map((album) => (
            <section
              key={album.id}
              className="rounded-2xl bg-white border border-[var(--border-subtle)] p-5 sm:p-6 shadow-sm space-y-5"
            >
              {/* Album Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={album.coverUrl}
                    alt={album.title}
                    className="w-24 h-16 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0 bg-[var(--bg-tint-100)]"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[var(--bg-tint-100)] text-[var(--brand-600)] px-2.5 py-0.5 font-semibold">
                        {album.category}
                      </span>
                      <span className="text-[var(--muted)]">{album.eventDate}</span>
                      <span className="font-semibold text-[var(--brand-900)]">
                        · {album.photos.length} ภาพ
                      </span>
                    </div>
                    <h3 className="font-head font-semibold text-lg text-[var(--brand-900)] mt-1 truncate">
                      {album.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/gallery/${album.id}`}
                    target="_blank"
                    className="rounded-lg border border-[var(--border-subtle)] text-[var(--brand-600)] hover:bg-[var(--bg-tint-50)] px-3 py-1.5 text-xs font-semibold"
                  >
                    ดูอัลบั้ม
                  </Link>
                  <AdminForm
                    action={deleteAlbumAction}
                    confirmMessage={`ยืนยันลบอัลบั้ม "${album.title}" และรูปภาพทั้งหมดในอัลบั้มนี้?`}
                    successMessage="ลบอัลบั้มเรียบร้อยแล้ว"
                  >
                    <input type="hidden" name="id" value={album.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> ลบอัลบั้ม
                    </button>
                  </AdminForm>
                </div>
              </div>

              {/* Edit Album Details */}
              <details className="border-t border-[var(--border-subtle)] pt-3">
                <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]">
                  <Pencil className="w-3.5 h-3.5" />
                  แก้ไขอัลบั้ม / เปลี่ยนรูปหน้าปก
                </summary>
                <AdminForm
                  action={updateAlbumAction}
                  successMessage="อัปเดตข้อมูลอัลบั้มเรียบร้อยแล้ว"
                  className="mt-3 space-y-3"
                >
                  <input type="hidden" name="id" value={album.id} />
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      required
                      name="title"
                      defaultValue={album.title}
                      placeholder="ชื่ออัลบั้ม"
                      className="sm:col-span-2 rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                    />
                    <input
                      name="category"
                      defaultValue={album.category}
                      placeholder="หมวดหมู่"
                      className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                    />
                    <input
                      name="eventDate"
                      defaultValue={album.eventDate}
                      placeholder="วันที่ / เดือน"
                      className="rounded-[10px] border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
                    />
                  </div>
                  <ImageUploadField
                    name="coverUrl"
                    initialValue={album.coverUrl}
                    label="รูปหน้าปกอัลบั้ม"
                    compact
                    allowClear={false}
                    presets={GALLERY_COVER_PRESETS}
                  />
                  <div className="text-right">
                    <button
                      type="submit"
                      className="rounded-[10px] bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white font-semibold px-4 py-1.5 text-xs"
                    >
                      บันทึกข้อมูลอัลบั้ม
                    </button>
                  </div>
                </AdminForm>
              </details>

              {/* Multi Upload Photos into Album */}
              <GalleryMultiUpload
                albumId={album.id}
                onBulkSave={addAlbumPhotosBulkAction}
                onAddByUrl={addAlbumPhotoAction}
              />

              {/* Photos Grid inside Album */}
              {album.photos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--muted)]">
                  ยังไม่มีรูปภาพในอัลบั้มนี้ — อัปโหลดรูปด้านบนได้เลย
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {album.photos.map((photo) => {
                    const isCover = album.coverUrl === photo.imageUrl;
                    return (
                      <div
                        key={photo.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[16/10] bg-[var(--bg-tint-100)]">
                          <img
                            src={photo.imageUrl}
                            alt={photo.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 rounded-md bg-[var(--brand-900)]/80 text-white px-2 py-0.5 text-[10px] font-semibold">
                            ลำดับ #{photo.sortOrder}
                          </span>
                          {isCover && (
                            <span className="absolute top-2 right-2 rounded-md bg-[var(--accent-400)] text-[var(--brand-950)] px-2 py-0.5 text-[10px] font-bold">
                              ปกอัลบั้ม
                            </span>
                          )}
                        </div>

                        <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                          <AdminForm
                            action={updateAlbumPhotoAction}
                            successMessage="บันทึกการแก้ไขรูปภาพเรียบร้อยแล้ว"
                            className="space-y-2"
                          >
                            <input type="hidden" name="id" value={photo.id} />
                            <input type="hidden" name="albumId" value={album.id} />
                            <input
                              required
                              name="title"
                              defaultValue={photo.title}
                              placeholder="คำบรรยายภาพ"
                              className="w-full rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1 text-xs font-medium"
                            />
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                required
                                name="imageUrl"
                                defaultValue={photo.imageUrl}
                                placeholder="URL รูป"
                                className="col-span-2 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1 text-[11px] font-mono"
                              />
                              <input
                                type="number"
                                name="sortOrder"
                                defaultValue={photo.sortOrder}
                                title="ลำดับการแสดง (เลขน้อยแสดงก่อนบนหน้าแรก)"
                                className="rounded-lg border border-[var(--border-subtle)] bg-white px-2 py-1 text-xs text-center"
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full rounded-lg bg-[var(--brand-500)] hover:bg-[var(--accent-600)] text-white font-semibold py-1 text-xs"
                            >
                              บันทึกชื่อ / ลำดับ / URL
                            </button>
                          </AdminForm>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                            <AdminForm
                              action={setAlbumCoverAction}
                              successMessage="ตั้งเป็นรูปหน้าปกอัลบั้มเรียบร้อยแล้ว"
                            >
                              <input type="hidden" name="albumId" value={album.id} />
                              <input
                                type="hidden"
                                name="coverUrl"
                                value={photo.imageUrl}
                              />
                              <button
                                type="submit"
                                disabled={isCover}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                  isCover
                                    ? "bg-[var(--bg-tint-100)] text-[var(--muted)] cursor-default"
                                    : "bg-white border border-[var(--border-subtle)] text-[var(--brand-900)] hover:bg-[var(--bg-tint-100)]"
                                }`}
                              >
                                <Star className="w-3 h-3" />
                                {isCover ? "ปกปัจจุบัน" : "ตั้งเป็นปก"}
                              </button>
                            </AdminForm>

                            <AdminForm
                              action={deleteAlbumPhotoAction}
                              confirmMessage={`ยืนยันลบรูป "${photo.title}"?`}
                              successMessage="ลบรูปภาพเรียบร้อยแล้ว"
                            >
                              <input type="hidden" name="id" value={photo.id} />
                              <input type="hidden" name="albumId" value={album.id} />
                              <button
                                type="submit"
                                className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 text-[11px] font-semibold"
                              >
                                <Trash2 className="w-3 h-3" /> ลบ
                              </button>
                            </AdminForm>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
