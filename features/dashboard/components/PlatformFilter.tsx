"use client";

import React from "react";
import { Check } from "lucide-react";
import type { Platform } from "../types/dashboard";
import { ALL_PLATFORMS } from "../types/dashboard";
import { PLATFORM_META } from "../lib/platforms";

interface PlatformFilterProps {
  value: Platform[];
  onChange: (platforms: Platform[]) => void;
}

/** Toggle which platforms the dashboard shows; at least one stays selected. */
export function PlatformFilter({ value, onChange }: PlatformFilterProps) {
  const isAll = value.length === ALL_PLATFORMS.length;

  const toggle = (p: Platform) => {
    if (value.includes(p)) {
      if (value.length === 1) return; // keep at least one platform
      onChange(value.filter((x) => x !== p));
    } else {
      onChange(ALL_PLATFORMS.filter((x) => x === p || value.includes(x)));
    }
  };

  const pill =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors";
  const idle =
    "border-transparent text-muted-foreground hover:bg-card hover:text-foreground";

  return (
    <div
      role="group"
      aria-label="เลือกแพลตฟอร์มที่จะแสดง"
      className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-secondary p-0.5"
    >
      <button
        type="button"
        aria-pressed={isAll}
        onClick={() => onChange([...ALL_PLATFORMS])}
        className={`${pill} ${
          isAll
            ? "border-primary bg-primary text-primary-foreground shadow-sm"
            : idle
        }`}
      >
        ทั้งหมด
      </button>
      {ALL_PLATFORMS.map((p) => {
        const on = value.includes(p);
        const meta = PLATFORM_META[p];
        return (
          <button
            key={p}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(p)}
            className={`${pill} ${on ? meta.active : idle}`}
          >
            {on ? <Check className="h-3 w-3" /> : <span className={`h-2 w-2 rounded-full ${meta.dot}`} />}
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
