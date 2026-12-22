"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function AdminForm({
  action,
  successMessage = "บันทึกข้อมูลเรียบร้อยแล้ว",
  confirmMessage,
  className,
  children,
}: {
  action: (formData: FormData) => Promise<void>;
  successMessage?: string;
  confirmMessage?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (confirmMessage && !window.confirm(confirmMessage)) {
      return;
    }
    const form = e.currentTarget;
    const formData = new FormData(form);
    setStatus(null);

    startTransition(async () => {
      try {
        await action(formData);
        setStatus({ type: "success", text: successMessage });
        router.refresh();
      } catch (err) {
        setStatus({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "เกิดข้อผิดพลาด ไม่สามารถบันทึกข้อมูลได้",
        });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      {children}
      {isPending && (
        <div className="mt-2 text-xs font-medium text-[var(--brand-600)]">
          กำลังดำเนินการ...
        </div>
      )}
      {status && (
        <div
          className={`mt-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {status.text}
        </div>
      )}
    </form>
  );
}
