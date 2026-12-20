"use client";
import Link from "next/link";
import { Menu, KeyRound } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebarStore";
import { useAuthStore } from "@/stores/authStore";

export function Header() {
  const { toggleOpen } = useSidebarStore();
  const { user } = useAuthStore();
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div className="flex items-center gap-3">
        <button
          aria-label="เปิดเมนู"
          onClick={toggleOpen}
          className="lg:hidden rounded-md p-1.5 text-slate-600 hover:bg-secondary hover:text-foreground transition-colors"
        >
          <Menu size={18} />
        </button>
        <span className="text-[11px] font-semibold tracking-[0.14em] text-slate-400">
          OPERATIONS / CHAWY
        </span>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/change-password"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-primary transition-colors"
        >
          <KeyRound size={14} />
          รีเซ็ตรหัสผ่าน
        </Link>
        <span className="text-slate-300">·</span>
        <span className="text-xs font-medium text-slate-600">
          {user?.name} · <span className="text-muted-foreground">{user?.role}</span>
        </span>
      </div>
    </header>
  );
}
