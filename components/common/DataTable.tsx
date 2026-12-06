"use client";

import { Pagination } from "./Pagination";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import type { ApiPaginationMeta } from "@/types/api";

export interface Column<T> {
  key: keyof T;
  label: string;
  money?: boolean;
  render?: (row: T) => React.ReactNode;
}

function TableSkeleton({
  columnCount,
  hasActions,
}: {
  columnCount: number;
  hasActions: boolean;
}) {
  const totalCols = columnCount + (hasActions ? 1 : 0);
  return (
    <section
      aria-busy="true"
      aria-label="กำลังโหลดข้อมูล"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
        <div className="h-3.5 w-16 animate-pulse rounded bg-slate-100" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80">
            <tr>
              {Array.from({ length: totalCols }).map((_, idx) => (
                <th key={idx} className="px-5 py-3">
                  <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, rowIdx) => (
              <tr key={rowIdx}>
                {Array.from({ length: totalCols }).map((_, colIdx) => (
                  <td key={colIdx} className="px-5 py-3.5">
                    <div
                      className="h-3.5 animate-pulse rounded bg-slate-100"
                      style={{ width: `${55 + ((rowIdx * 17 + colIdx * 23) % 35)}%` }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function DataTable<T extends { id: string | number }>({
  rows,
  columns,
  meta,
  isLoading,
  isError,
  onRetry,
  onPageChange,
  onLimitChange,
  actions,
}: {
  rows: T[];
  columns: Column<T>[];
  meta: ApiPaginationMeta;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  actions?: (row: T) => React.ReactNode;
}) {
  if (isLoading) {
    return <TableSkeleton columnCount={columns.length} hasActions={Boolean(actions)} />;
  }
  if (isError) {
    return (
      <ErrorState
        message="โหลดข้อมูลไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ ERP API"
        onRetry={onRetry}
      />
    );
  }

  const limit = meta.limit || 10;
  const totalPages =
    meta.totalPages && meta.totalPages > 0
      ? meta.totalPages
      : Math.max(1, Math.ceil(meta.total / limit));

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-slate-800">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          รายการทั้งหมด
        </span>
        <span className="text-xs tabular-nums text-slate-500">
          {meta.total.toLocaleString("th-TH")} รายการ
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 border-b border-slate-200/80 bg-slate-50/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
            <tr>
              {columns.map((c) => (
                <th
                  key={String(c.key)}
                  className={
                    "whitespace-nowrap px-5 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 " +
                    (c.money ? "text-right" : "text-left")
                  }
                >
                  {c.label}
                </th>
              ))}
              {actions && (
                <th className="whitespace-nowrap px-5 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <span>จัดการ</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
              >
                {columns.map((c) => (
                  <td
                    key={String(c.key)}
                    className={
                      "whitespace-nowrap px-5 py-3 " +
                      (c.money
                        ? "text-right font-medium tabular-nums text-slate-900 dark:text-slate-100"
                        : "text-left text-slate-700 dark:text-slate-300")
                    }
                  >
                    {c.render ? (
                      c.render(row)
                    ) : row[c.key] === null ||
                      row[c.key] === undefined ||
                      row[c.key] === "" ? (
                      "—"
                    ) : c.money ? (
                      new Intl.NumberFormat("th-TH", {
                        style: "currency",
                        currency: "THB",
                      }).format(Number(row[c.key]))
                    ) : (
                      String(row[c.key])
                    )}
                  </td>
                ))}
                {actions && (
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    {actions(row)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <EmptyState
            title="ไม่พบข้อมูลตามเงื่อนไขนี้"
            description="ลองปรับเปลี่ยนคำค้นหาหรือตัวกรองเพื่อดูรายการอื่น"
            className="rounded-none border-0 py-12"
          />
        )}
      </div>

      <div className="border-t border-slate-100 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-900/30">
        <Pagination
          currentPage={meta.page}
          totalPages={totalPages}
          totalItems={meta.total}
          limit={limit}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      </div>
    </section>
  );
}
