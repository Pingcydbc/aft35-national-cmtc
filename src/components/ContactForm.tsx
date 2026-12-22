"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      senderName: String(formData.get("senderName") || ""),
      senderEmail: String(formData.get("senderEmail") || ""),
      senderPhone: String(formData.get("senderPhone") || ""),
      organization: String(formData.get("organization") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "เกิดข้อผิดพลาด");
      } else {
        setSuccess(true);
        form.reset();
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl bg-white border border-[var(--border-subtle)] p-6 shadow-sm space-y-4"
    >
      <h2 className="font-head font-semibold text-xl text-[var(--brand-900)]">
        ส่งข้อความถึงศูนย์ประสานงาน
      </h2>

      {success && (
        <div className="rounded-xl bg-[var(--accent-500)]/10 border border-[var(--accent-500)]/40 text-[var(--accent-600)] p-3.5 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>ส่งข้อความเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 p-3.5 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
            ชื่อ-สกุล *
          </label>
          <input
            required
            name="senderName"
            type="text"
            placeholder="เช่น อ.สมชาย ใจดี"
            className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
            อีเมล *
          </label>
          <input
            required
            name="senderEmail"
            type="email"
            placeholder="name@college.ac.th"
            className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
            เบอร์โทรศัพท์
          </label>
          <input
            name="senderPhone"
            type="tel"
            placeholder="08x-xxx-xxxx"
            className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
            สถานศึกษา / หน่วยงาน
          </label>
          <input
            name="organization"
            type="text"
            placeholder="เช่น วิทยาลัยเทคนิค..."
            className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
          หัวข้อติดต่อ *
        </label>
        <input
          required
          name="subject"
          type="text"
          placeholder="เช่น สอบถามรายละเอียดสนามแข่งขันหรือที่พัก"
          className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
          รายละเอียด *
        </label>
        <textarea
          required
          name="message"
          rows={4}
          placeholder="พิมพ์ข้อความที่ต้องการสอบถาม..."
          className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--brand-600)] hover:bg-[var(--brand-700)] disabled:opacity-60 text-white font-semibold px-6 py-2.5 text-sm"
      >
        <Send className="w-4 h-4" />
        {loading ? "กำลังส่ง..." : "ส่งข้อความ"}
      </button>
    </form>
  );
}
