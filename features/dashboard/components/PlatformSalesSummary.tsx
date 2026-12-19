"use client";

import React from "react";
import type { Platform } from "../types/dashboard";
import { PLATFORM_META } from "../lib/platforms";

interface PlatformSalesSummaryProps {
  platforms: Platform[];
  totals: Partial<Record<Platform, number>>;
  /** Platforms whose figure is still loading. */
  loading: Partial<Record<Platform, boolean>>;
  notes: Record<Platform, string>;
}

const money = (v: number) =>
  new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(v);

/** Combined sales across the selected platforms, with each platform's share. */
export function PlatformSalesSummary({ platforms, totals, loading, notes }: PlatformSalesSummaryProps) {
  const anyLoading = platforms.some((p) => loading[p]);
  const grand = platforms.reduce((sum, p) => sum + (totals[p] ?? 0), 0);

  return (
    <section aria-label="ยอดขายตามแพลตฟอร์ม" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-sidebar-border bg-sidebar p-5 text-white shadow-sm">
        <p className="text-xs font-medium text-sidebar-foreground">ยอดขายรวม {platforms.length === 3 ? "ทุกแพลตฟอร์ม" : `${platforms.length} แพลตฟอร์ม`}</p>
        <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums text-white">
          {anyLoading ? <span className="inline-block h-8 w-32 animate-pulse rounded bg-sidebar-hover" /> : money(grand)}
        </p>
        <p className="mt-3 text-[11px] text-blue-300">
          {platforms.map((p) => PLATFORM_META[p].label).join(" + ")}
        </p>
      </div>

      {platforms.map((p) => {
        const value = totals[p] ?? 0;
        const share = grand > 0 ? Math.round((value / grand) * 100) : 0;
        return (
          <div
            key={p}
            className="rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
                <span className={`h-2 w-2 rounded-full ${PLATFORM_META[p].dot}`} />
                {PLATFORM_META[p].label}
              </span>
              {!loading[p] && !anyLoading && <span className="tabular-nums font-medium">{share}%</span>}
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {loading[p] ? <span className="inline-block h-7 w-28 animate-pulse rounded bg-secondary" /> : money(value)}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
              <div className={`h-full rounded-full ${PLATFORM_META[p].dot}`} style={{ width: `${anyLoading ? 0 : share}%` }} />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">{notes[p]}</p>
          </div>
        );
      })}
    </section>
  );
}
