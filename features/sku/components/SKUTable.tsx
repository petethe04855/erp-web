"use client";
import { toast } from "@/stores/toastStore";
import { getErrorMessage } from "@/lib/errors";

import React, { useState } from "react";
import { Pagination } from "@/components/common/Pagination";
import { Loading } from "@/components/common/Loading";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Trash2,
  Loader2,
  AlertTriangle,
  Edit,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  Calendar,
  Coins,
  Image as ImageIcon,
} from "lucide-react";
import { formatThaiDateTime, getImageUrl } from "@/lib/utils";
import { SKUReceiptHistoryRow } from "./SKUReceiptHistoryRow";
import { SKUCostHistoryModal } from "./SKUCostHistoryModal";
import { SKUBulkDeleteDialog } from "./SKUBulkDeleteDialog";
import type { SKU, BulkDeleteSKUResult } from "../types/sku";
import type { ApiPaginationMeta } from "@/types/api";
import { Switch } from "@/components/ui/switch";

interface SKUTableProps {
  skus: SKU[];
  meta: ApiPaginationMeta;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onRetry: () => void;
  onDelete?: (sku: string | number) => Promise<unknown>;
  /** Enables row checkboxes and the "delete selected" action. */
  onBulkDelete?: (ids: number[]) => Promise<BulkDeleteSKUResult>;
  onEdit?: (sku: SKU) => void;
  onChangeStatus: (sku: string | number, status: string) => Promise<unknown>;
  onAdjustStock?: (sku: SKU) => void;
  onSelectSKU?: (sku: SKU) => void;
}

export function SKUTable({
  skus,
  meta,
  isLoading,
  isError,
  onPageChange,
  onLimitChange,
  onRetry,
  onDelete,
  onBulkDelete,
  onEdit,
  onChangeStatus,
  onAdjustStock,
}: SKUTableProps) {
  const [deletingSku, setDeletingSku] = useState<SKU | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [costHistorySku, setCostHistorySku] = useState<SKU | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [selectionPage, setSelectionPage] = useState(meta.page);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  // Selection is scoped to the visible page: clear it when the page changes.
  if (selectionPage !== meta.page) {
    setSelectionPage(meta.page);
    setSelectedIds(new Set());
  }

  // Only rows still on screen count (rows removed by a refetch drop out).
  const selectedSkus = skus.filter((s) => selectedIds.has(s.id));
  const allSelected = skus.length > 0 && selectedSkus.length === skus.length;
  const someSelected = selectedSkus.length > 0 && !allSelected;

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? new Set() : new Set(skus.map((s) => s.id)));
  };

  const handleBulkDone = (res: BulkDeleteSKUResult) => {
    const deleted = new Set(res.results.filter((r) => r.deleted).map((r) => r.id));
    setSelectedIds((prev) => new Set([...prev].filter((id) => !deleted.has(id))));
  };

  const toggleRow = (skuId: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(skuId)) {
        next.delete(skuId);
      } else {
        next.add(skuId);
      }
      return next;
    });
  };

  if (isLoading) return <Loading message="กำลังโหลดข้อมูล SKU…" />;
  if (isError)
    return (
      <ErrorState
        message="โหลดข้อมูลไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ ERP API"
        onRetry={onRetry}
      />
    );

  const limit = meta.limit || 10;
  const totalPages =
    meta.totalPages && meta.totalPages > 0
      ? meta.totalPages
      : Math.max(1, Math.ceil(meta.total / limit));

  const handleDeleteConfirm = async () => {
    if (!deletingSku || !onDelete) return;
    try {
      setIsDeleting(true);
      await onDelete(deletingSku.sku || deletingSku.id);
      setDeletingSku(null);
      toast.success("ลบ SKU เรียบร้อยแล้ว");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "ลบ SKU ไม่สำเร็จ"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleChangeStatus = async (sku: string | number, status: string) => {
    try {
      await onChangeStatus(sku, status);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "เปลี่ยนสถานะไม่สำเร็จ"));
    }
  };

  return (
    <>
      <section className="border border-neutral-200 bg-white rounded-xl overflow-hidden shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800">
          <span className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            รายการ SKU ทั้งหมด
          </span>
          <div className="flex items-center gap-3">
            {onBulkDelete && selectedSkus.length > 0 && (
              <>
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  เลือก {selectedSkus.length} รายการ
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setSelectedIds(new Set())}
                >
                  ล้างที่เลือก
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-7 gap-1 px-2.5 text-xs"
                  onClick={() => setIsBulkDeleteOpen(true)}
                >
                  <Trash2 className="h-3 w-3" />
                  ลบที่เลือก ({selectedSkus.length})
                </Button>
              </>
            )}
            <span className="text-xs text-neutral-500">
              {meta.total.toLocaleString("th-TH")} รายการ
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-neutral-50/80 dark:bg-neutral-900/50">
              <TableRow className="hover:bg-transparent">
                {onBulkDelete && (
                  <TableHead className="w-10 px-3 text-center">
                    <input
                      type="checkbox"
                      aria-label="เลือกทั้งหมดในหน้านี้"
                      className="h-4 w-4 cursor-pointer accent-rose-600"
                      checked={allSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someSelected;
                      }}
                      disabled={skus.length === 0}
                      onChange={toggleSelectAll}
                    />
                  </TableHead>
                )}
                <TableHead className="w-10 px-3 text-center"></TableHead>
                <TableHead className="w-16 px-4 py-3 text-center whitespace-nowrap">
                  รูปภาพ
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap">
                  SKU
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap">
                  ชื่อสินค้า
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap">
                  วันที่สร้าง SKU
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap">
                  รับเข้าล่าสุด
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap w-48">
                  การใช้สต็อก (ใช้ไป / คงเหลือ)
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap text-right">
                  คงเหลือพร้อมขาย
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap text-center">
                  สถานะ
                </TableHead>
                <TableHead className="px-4 py-3 whitespace-nowrap text-right">
                  จัดการ
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {skus.map((item) => {
                const isExpanded = expandedRows.has(item.id);
                const isSelected = selectedIds.has(item.id);
                const onHandQty = item.onHand ?? item.stockQuantity ?? 0;
                const reservedQty = item.reserved ?? item.reservedStock ?? 0;
                const usedQty = item.usedQty ?? item.used ?? 0;
                const availableQty =
                  item.available ?? Math.max(0, onHandQty - reservedQty);

                const totalCapacity = onHandQty + usedQty;
                const usedPct =
                  totalCapacity > 0
                    ? Math.min(100, Math.round((usedQty / totalCapacity) * 100))
                    : 0;

                return (
                  <React.Fragment key={item.id}>
                    <TableRow
                      data-state={isSelected ? "selected" : undefined}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-rose-50/60 dark:bg-rose-950/20"
                          : isExpanded
                          ? "bg-neutral-50/50 dark:bg-neutral-800/40"
                          : "hover:bg-neutral-50/70 dark:hover:bg-neutral-800/50"
                      }`}
                    >
                      {onBulkDelete && (
                        <TableCell className="w-10 px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`เลือก SKU ${item.sku}`}
                            className="h-4 w-4 cursor-pointer accent-rose-600"
                            checked={isSelected}
                            onChange={() => toggleSelect(item.id)}
                          />
                        </TableCell>
                      )}

                      {/* Expand Toggle */}
                      <TableCell className="w-10 px-2 py-3 text-center">
                        <button
                          type="button"
                          aria-label={
                            isExpanded
                              ? "ย่อประวัติรับเข้า"
                              : "ขยายประวัติรับเข้า"
                          }
                          aria-expanded={isExpanded}
                          onClick={() => toggleRow(item.id)}
                          className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </TableCell>

                      {/* Image Thumbnail */}
                      <TableCell className="px-4 py-3 text-center align-middle">
                        <div className="h-10 w-10 mx-auto rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 overflow-hidden flex items-center justify-center flex-shrink-0">
                          {item.image && !failedImages.has(item.id) ? (
                            <img
                              src={getImageUrl(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                              onError={() => {
                                setFailedImages((prev) => {
                                  const next = new Set(prev);
                                  next.add(item.id);
                                  return next;
                                });
                              }}
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-neutral-400 dark:text-neutral-500" />
                          )}
                        </div>
                      </TableCell>

                      {/* SKU */}
                      <TableCell className="px-4 py-3 whitespace-nowrap font-mono font-medium text-neutral-900 dark:text-neutral-100">
                        <div className="flex items-center gap-1.5">
                          <span>{item.sku}</span>
                          {item.isBundle && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] px-1 py-0 font-normal"
                            >
                              ชุด
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      {/* Name */}
                      <TableCell className="px-4 py-3 whitespace-nowrap text-neutral-800 dark:text-neutral-200">
                        <div className="flex flex-col">
                          <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
                            {item.name}
                          </span>
                          {item.category && (
                            <span className="text-[11px] text-neutral-400">
                              {item.category}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* วันที่สร้าง SKU (createdAt) */}
                      <TableCell className="px-4 py-3 whitespace-nowrap text-xs text-neutral-600 dark:text-neutral-400">
                        <div className="flex items-center gap-1 font-mono">
                          <Calendar className="h-3 w-3 text-neutral-400" />
                          <span>{formatThaiDateTime(item.createdAt)}</span>
                        </div>
                      </TableCell>

                      {/* วันที่รับเข้าล่าสุด (lastReceivedAt) */}
                      <TableCell className="px-4 py-3 whitespace-nowrap text-xs text-neutral-600 dark:text-neutral-400">
                        {item.lastReceivedAt ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-neutral-800 dark:text-neutral-200 font-medium">
                              {formatThaiDateTime(item.lastReceivedAt)}
                            </span>
                            {typeof item.receiptCount === "number" &&
                              item.receiptCount > 0 && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                                  รับเข้า {item.receiptCount} ครั้ง
                                </span>
                              )}
                          </div>
                        ) : (
                          <span className="text-neutral-400">-</span>
                        )}
                      </TableCell>

                      {/* Stock Usage & Progress Bar */}
                      <TableCell className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col gap-1 w-44">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-neutral-500 font-mono text-[11px]">
                              ใช้ไป {usedQty.toLocaleString("th-TH")} / คงเหลือ{" "}
                              {onHandQty.toLocaleString("th-TH")}
                            </span>
                            <span
                              className={`font-semibold font-mono text-[11px] ${
                                usedPct >= 90
                                  ? "text-rose-600 dark:text-rose-400"
                                  : usedPct >= 50
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-emerald-600 dark:text-emerald-400"
                              }`}
                            >
                              {usedPct}%
                            </span>
                          </div>
                          <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                usedPct >= 90
                                  ? "bg-rose-500"
                                  : usedPct >= 50
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                              }`}
                              style={{ width: `${usedPct}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>

                      {/* Available Stock */}
                      <TableCell className="px-4 py-3 whitespace-nowrap text-right tabular-nums">
                        <div className="flex flex-col items-end">
                          <span
                            className={`font-semibold text-sm ${
                              availableQty <= 0
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          >
                            {availableQty.toLocaleString("th-TH")}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            (คงเหลือ {onHandQty.toLocaleString("th-TH")})
                          </span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="px-4 py-3 whitespace-nowrap text-center">
                        <Switch
                          checked={item.status === "active" ? true : false}
                          onCheckedChange={() =>
                            handleChangeStatus(
                              item.sku,
                              item.status === "active" ? "inactive" : "active",
                            )
                          }
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="px-4 py-3 text-right whitespace-nowrap">
                        <div
                          className="flex items-center justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {onAdjustStock && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950/40 gap-1"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAdjustStock(item);
                              }}
                              title="ปรับยอดสต็อกคงเหลือ"
                            >
                              <SlidersHorizontal className="h-3 w-3" />
                              <span>ปรับยอด</span>
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200 dark:border-amber-800 dark:text-amber-400"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCostHistorySku(item);
                            }}
                            title="ประวัติต้นทุนสินค้าตามช่วงเวลา (Shopee Cost History)"
                          >
                            <Coins className="h-3 w-3" />
                          </Button>
                          {onEdit && (
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 text-neutral-600 hover:text-primary hover:bg-neutral-50 border-neutral-200 dark:border-neutral-700 dark:text-neutral-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEdit(item);
                              }}
                              title="แก้ไขข้อมูลสินค้า / รูปภาพ"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                          {onDelete && (
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 border-neutral-200 dark:border-neutral-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingSku(item);
                              }}
                              title="ลบ SKU สินค้า"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* Expandable Receipt History Row */}
                    <SKUReceiptHistoryRow
                      skuId={item.id}
                      skuCode={item.sku}
                      isExpanded={isExpanded}
                      colSpan={onBulkDelete ? 11 : 10}
                    />
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>

          {skus.length === 0 && (
            <div className="text-center py-12 text-sm text-neutral-500">
              <p className="font-medium text-neutral-600 dark:text-neutral-400">
                ไม่พบข้อมูล SKU ตามเงื่อนไขนี้
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                ลองปรับเปลี่ยนคำค้นหาหรือตัวกรอง
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/30 dark:bg-neutral-900/30">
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

      {/* Delete Confirmation Modal */}
      {deletingSku && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                  ยืนยันการลบ SKU สินค้า
                </h3>
                <p className="text-xs text-neutral-500">
                  คุณต้องการลบข้อมูลสินค้านี้ออกจากระบบหรือไม่?
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-neutral-50 p-3 text-xs border border-neutral-200 dark:bg-neutral-800/50 dark:border-neutral-700 space-y-1">
              <div>
                <span className="text-neutral-500">รหัส SKU: </span>
                <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100">
                  {deletingSku.sku}
                </span>
              </div>
              <div>
                <span className="text-neutral-500">ชื่อสินค้า: </span>
                <span className="font-medium text-neutral-800 dark:text-neutral-200">
                  {deletingSku.name}
                </span>
              </div>
            </div>

            <p className="text-xs text-rose-600">
              ⚠️ การลบ SKU จะลบรายการสินค้าและสต็อกคงเหลือที่เกี่ยวข้อง
              การกระทำนี้ไม่สามารถย้อนกลับได้
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={isDeleting}
                onClick={() => setDeletingSku(null)}
              >
                ยกเลิก
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    กำลังลบ...
                  </>
                ) : (
                  "ยืนยันลบข้อมูล"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation */}
      {onBulkDelete && (
        <SKUBulkDeleteDialog
          open={isBulkDeleteOpen}
          skus={selectedSkus}
          onOpenChange={setIsBulkDeleteOpen}
          onConfirm={onBulkDelete}
          onDone={handleBulkDone}
        />
      )}

      {/* SKU Cost History Modal */}
      <SKUCostHistoryModal
        isOpen={Boolean(costHistorySku)}
        sku={costHistorySku?.sku || ""}
        skuName={costHistorySku?.name}
        onClose={() => setCostHistorySku(null)}
      />
    </>
  );
}
