"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebarStore";
import { useAuthStore } from "@/stores/authStore";
import { useMyPermissions } from "@/features/permissions/hooks/useMyPermissions";
import { filterNavSections } from "@/constants/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { isOpen, setOpen, isCollapsed, toggleCollapse } = useSidebarStore();
  const { user, logout } = useAuthStore();
  const perms = useMyPermissions();

  const visibleSections = useMemo(
    () =>
      filterNavSections({
        role: user?.role,
        isOwner: perms.isOwner,
        isReady: perms.isReady,
        canOpenPath: perms.canOpenPath,
      }),
    [user?.role, perms.isOwner, perms.isReady, perms.canOpenPath],
  );

  const isCurrent = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const content = (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      {/* Brand Header */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-slate-200/80 bg-white transition-all",
            isCollapsed ? "justify-center px-2" : "justify-between px-4",
          )}
        >
          {isCollapsed ? (
            <button
              type="button"
              onClick={toggleCollapse}
              className="group flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white font-bold text-xs tracking-wider hover:bg-slate-800 transition-colors shadow-sm"
              title="ขยายเมนู (คลิกเพื่อขยาย)"
              aria-label="ขยายเมนู"
            >
              <span className="group-hover:hidden">C</span>
              <ChevronRight size={16} className="hidden group-hover:block" />
            </button>
          ) : (
            <>
              <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white font-bold text-sm tracking-wider shadow-sm">
                  C
                </div>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-bold tracking-tight text-slate-900 leading-none">
                    CHAWY ERP
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] uppercase tracking-widest text-slate-400">
                    Workspace v2
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={toggleCollapse}
                className="hidden lg:flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                title="ย่อเมนู"
                aria-label="ย่อเมนู"
              >
                <ChevronLeft size={16} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="ปิดเมนู"
            className="lg:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav aria-label="เมนูหลัก" className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
          {visibleSections.map((section) => (
            <div key={section.title} className="space-y-0.5">
              {!isCollapsed && (
                <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const active = isCurrent(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all",
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900",
                      isCollapsed && "justify-center px-2",
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon
                      size={16}
                      className={cn(
                        "shrink-0 transition-colors",
                        active ? "text-white" : "text-slate-400 group-hover:text-slate-700",
                      )}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Footer */}
      <div className="shrink-0 border-t border-slate-200/80 bg-white p-2.5">
        <div
          className={cn(
            "flex items-center justify-between rounded-lg p-2 hover:bg-slate-50 transition-colors",
            isCollapsed && "flex-col gap-2",
          )}
        >
          {!isCollapsed && (
            <div className="min-w-0 flex-1 overflow-hidden pr-2">
              <div className="truncate text-xs font-semibold text-slate-900 leading-tight">
                {user?.name || "ผู้ใช้งานระบบ"}
              </div>
              <div className="mt-0.5 truncate text-[10px] text-slate-400 leading-tight">
                {user?.email || ""}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="ออกจากระบบ"
            aria-label="ออกจากระบบ"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden lg:flex h-screen sticky top-0 shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200",
          isCollapsed ? "w-16" : "w-64",
        )}
      >
        {content}
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {content}
      </aside>
    </>
  );
}
