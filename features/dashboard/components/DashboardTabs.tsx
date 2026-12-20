"use client";

import React, { useRef } from "react";
import { Package, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type DashboardView = "sales" | "customers" | "profit";

export const DASHBOARD_VIEWS: { id: DashboardView; label: string; icon: LucideIcon }[] = [
  { id: "sales", label: "ยอดขายและแนวโน้ม", icon: TrendingUp },
  { id: "customers", label: "ลูกค้า", icon: Users },
  { id: "profit", label: "สินค้า กำไร และบัญชี", icon: Package },
];

/** Reads `?view=` from a query string. */
export function viewFromSearch(search: string): DashboardView | null {
  const v = new URLSearchParams(search).get("view");
  return DASHBOARD_VIEWS.some((x) => x.id === v) ? (v as DashboardView) : null;
}

export const tabId = (v: DashboardView) => `dashboard-tab-${v}`;
export const panelId = (v: DashboardView) => `dashboard-panel-${v}`;

interface DashboardTabsProps {
  value: DashboardView;
  onChange: (view: DashboardView) => void;
}

/** The dashboard's main sections, as tabs. */
export function DashboardTabs({ value, onChange }: DashboardTabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + DASHBOARD_VIEWS.length) % DASHBOARD_VIEWS.length;
    onChange(DASHBOARD_VIEWS[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="ส่วนของแดชบอร์ด"
      className="mb-4 inline-flex max-w-full items-center gap-1 overflow-x-auto overflow-y-hidden rounded-xl border border-border bg-secondary p-1"
    >
      {DASHBOARD_VIEWS.map((v, i) => {
        const on = v.id === value;
        const Icon = v.icon;
        return (
          <button
            key={v.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={tabId(v.id)}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={panelId(v.id)}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(v.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
              on
                ? "bg-card text-primary font-semibold shadow-sm ring-1 ring-primary/15"
                : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 transition-colors",
                on
                  ? "text-primary"
                  : "text-slate-400 group-hover:text-foreground",
              )}
              aria-hidden
            />
            <span>{v.label}</span>
          </button>
        );
      })}
    </div>
  );
}
