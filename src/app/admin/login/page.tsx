"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "เข้าสู่ระบบไม่สำเร็จ");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen hero-scene flex items-center justify-center p-4">
      <HeroBackdrop variant="full" />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white/95 backdrop-blur-md shadow-2xl border border-[var(--border-subtle)] p-6 sm:p-8 space-y-6">
        <div className="flex justify-end -mt-1">
          <ThemeSwitcher compact />
        </div>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--brand-900)] via-[var(--brand-700)] to-[var(--accent-500)] text-[var(--accent-200)] flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-head font-bold text-2xl text-[var(--brand-900)]">
            ระบบจัดการหลังบ้าน (Admin)
          </h1>
          <p className="text-xs text-[var(--muted)]">
            อวท. ระดับชาติ ครั้งที่ 35 · สำนักงานอาชีวศึกษาจังหวัดเชียงใหม่
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 p-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
              อีเมลเจ้าหน้าที่
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="กรอกอีเมลผู้ดูแลระบบ..."
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--brand-900)] mb-1">
              รหัสผ่าน
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่าน..."
              className="w-full rounded-[10px] border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-shine w-full rounded-[10px] bg-gradient-to-r from-[var(--brand-800)] via-[var(--brand-600)] to-[var(--brand-500)] hover:opacity-95 disabled:opacity-60 text-white font-semibold py-2.5 text-sm shadow-md transition-opacity"
          >
            {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-600)] hover:text-[var(--brand-500)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            กลับหน้าเว็บไซต์หลัก
          </Link>
        </div>
      </div>
    </div>
  );
}
