"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useAuthStore } from "@/stores/authStore";
import { useMyPermissions } from "@/features/permissions/hooks/useMyPermissions";
import { filterNavSections, type NavItem } from "@/constants/navigation";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FlatCommandItem extends NavItem {
  section: string;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const perms = useMyPermissions();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const allItems = useMemo<FlatCommandItem[]>(() => {
    const sections = filterNavSections({
      role: user?.role,
      isOwner: perms.isOwner,
      isReady: perms.isReady,
      canOpenPath: perms.canOpenPath,
    });
    return sections.flatMap((section) =>
      section.items.map((item) => ({ ...item, section: section.title })),
    );
  }, [user?.role, perms.isOwner, perms.isReady, perms.canOpenPath]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) => {
      const haystack = [
        item.label,
        item.section,
        item.href,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allItems, query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const handleSelect = (href: string) => {
    onOpenChange(false);
    setQuery("");
    setActiveIndex(0);
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === "Enter" && filtered[safeIndex]) {
      e.preventDefault();
      handleSelect(filtered[safeIndex].href);
    }
  };

  return (
    <Dialog
      open={open}
      zIndex={80}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setQuery("");
          setActiveIndex(0);
        }
      }}
    >
      <DialogContent className="sm:max-w-lg overflow-hidden p-0">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="พิมพ์ชื่อเมนูหรือโมดูล ERP ที่ต้องการไป..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            autoFocus
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              ไม่พบเมนูที่ตรงกับ &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === safeIndex;
                return (
                  <li key={item.href} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.href)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors",
                        active
                          ? "bg-slate-900 text-white"
                          : "text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          size={15}
                          className={cn(
                            "shrink-0",
                            active ? "text-white" : "text-slate-400",
                          )}
                        />
                        <span className="truncate font-medium">{item.label}</span>
                        <span
                          className={cn(
                            "truncate text-[10px]",
                            active ? "text-slate-300" : "text-slate-400",
                          )}
                        >
                          · {item.section}
                        </span>
                      </div>
                      {active && (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[10px] text-slate-500">
          <span>ใช้ ↑ ↓ เพื่อเลือก และ Enter เพื่อเปิดหน้า</span>
          <span>Ctrl + K</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
