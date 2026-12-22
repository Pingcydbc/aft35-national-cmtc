"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@aft39-national.local");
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
    <div className="min-h-screen weave hero-wash flex items-center justify-center p-4">
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl border border-[#e6e3d9] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#450a0a] text-[#e3a72f] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-head font-bold text-2xl text-[#450a0a]">
            ระบบจัดการหลังบ้าน (Admin)
          </h1>
          <p className="text-xs text-[#677089]">
            อวท. ระดับชาติ ครั้งที่ 39 · วิทยาลัยเทคนิคเชียงใหม่
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 p-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#450a0a] mb-1">
              อีเมลเจ้าหน้าที่
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#450a0a] mb-1">
              รหัสผ่าน
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่าน..."
              className="w-full rounded-[10px] border border-[#e6e3d9] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[10px] bg-[#e3a72f] hover:bg-[#c98d16] disabled:opacity-60 text-[#450a0a] font-semibold py-2.5 text-sm"
          >
            {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="rounded-xl bg-[#fef2f2] border border-[#e6e3d9] p-3 text-xs text-[#677089]">
          <div className="font-semibold text-[#450a0a]">บัญชีทดสอบ (จาก Seed):</div>
          <div>Email: admin@aft39-national.local</div>
          <div>Password: Admin@1234</div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991b1b] hover:text-[#c98d16]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            กลับหน้าเว็บไซต์หลัก
          </Link>
        </div>
      </div>
    </div>
  );
}
