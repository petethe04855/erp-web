"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Filter, RotateCcw } from "lucide-react";

export interface SearchPanelProps {
  title?: string;
  onReset?: () => void;
  activeFilterCount?: number;
  children: React.ReactNode;
  className?: string;
}

export function SearchPanel({
  title = "ค้นหา / ตัวกรอง",
  onReset,
  activeFilterCount = 0,
  children,
  className = "",
}: SearchPanelProps) {
  return (
    <aside
      className={`space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            {title}
          </h2>
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-soft-foreground">
              {activeFilterCount}
            </span>
          )}
        </div>

        {onReset && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onReset}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-primary"
            title="ล้างตัวกรองทั้งหมด"
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            ล้าง
          </Button>
        )}
      </div>

      <div className="space-y-4">{children}</div>
    </aside>
  );
}
