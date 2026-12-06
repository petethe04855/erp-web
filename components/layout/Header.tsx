"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  KeyRound,
  Search,
  ChevronRight,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { useSidebarStore } from "@/stores/sidebarStore";
import { useAuthStore } from "@/stores/authStore";
import { resolveRouteMeta } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { CommandPalette } from "./CommandPalette";

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function Header() {
  const pathname = usePathname();
  const { toggleOpen } = useSidebarStore();
  const { user, logout } = useAuthStore();
  const [commandOpen, setCommandOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const routeMeta = resolveRouteMeta(pathname);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
        {/* Left: Mobile drawer button + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="เปิดเมนู"
            onClick={toggleOpen}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu size={18} />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline text-slate-400 font-medium">
              {routeMeta?.section || "CHAWY ERP"}
            </span>
            {routeMeta && (
              <>
                <ChevronRight className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-slate-300" />
                <span className="truncate font-semibold text-slate-800">
                  {routeMeta.label}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Command Palette trigger + User Account Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800"
            title="ค้นหาและไปที่เมนู (Ctrl+K)"
          >
            <Search size={14} className="text-slate-400" />
            <span className="hidden md:inline">ไปที่เมนู...</span>
            <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-left transition-colors hover:border-slate-200 hover:bg-slate-50"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                {getInitials(user?.name)}
              </div>
              <div className="hidden sm:block min-w-0 max-w-[140px]">
                <p className="truncate text-xs font-medium text-slate-800 leading-tight">
                  {user?.name || "ผู้ใช้งานระบบ"}
                </p>
                <p className="truncate text-[10px] text-slate-400 uppercase tracking-wide leading-tight">
                  {user?.role || ""}
                </p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                <div className="border-b border-slate-100 px-2.5 py-2 mb-1">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {user?.name || "ผู้ใช้งานระบบ"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {user?.email || ""}
                  </p>
                  {user?.role && (
                    <Badge variant="neutral" className="mt-1.5 text-[10px] uppercase">
                      {user.role}
                    </Badge>
                  )}
                </div>

                <Link
                  href="/change-password"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <KeyRound size={14} className="text-slate-400" />
                  เปลี่ยนรหัสผ่าน
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut size={14} />
                  ออกจากระบบ
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  );
}
