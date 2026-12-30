"use client";
import { DataTable } from "@/components/common/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RecordDetails } from "@/features/erp/components/RecordDetails";
import { Pencil, RotateCcw } from "lucide-react";
import type { GoodsIssueRecord } from "../types/warehouse";
import type { ApiPaginationMeta } from "@/types/api";
interface GoodsIssueTableProps {
  issues: GoodsIssueRecord[];
  meta: ApiPaginationMeta;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onEdit?: (issue: GoodsIssueRecord) => void;
  onVoid?: (issue: GoodsIssueRecord) => void;
}
export function GoodsIssueTable(props: GoodsIssueTableProps) {
  return (
    <DataTable
      {...props}
      rows={props.issues}
      columns={[
        { key: "issueNumber", label: "ใบเบิกสินค้า" },
        { key: "orderNumber", label: "อ้างอิงคำสั่งซื้อ" },
        { key: "reason", label: "เหตุผล" },
        { key: "warehouse", label: "ช่องทาง" },
        { key: "totalItems", label: "จำนวนเบิก" },
        { key: "issuedDate", label: "วันที่" },
        {
          key: "status",
          label: "สถานะ",
          render: (row) =>
            row.status === "VOIDED" ? (
              <Badge variant="outline" className="border-rose-200 bg-rose-50 text-rose-700 text-[11px]">
                ยกเลิกแล้ว
              </Badge>
            ) : (
              <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px]">
                ปกติ
              </Badge>
            ),
        },
      ]}
      actions={(row) => (
        <div className="flex items-center justify-end gap-1.5">
          <RecordDetails resource="goods-issues" id={row.id} />
          {row.canVoid && props.onEdit && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => props.onEdit?.(row)}
              className="h-7 px-2 text-xs text-slate-700 border-slate-200 hover:bg-slate-50"
            >
              <Pencil className="mr-1 h-3 w-3" />
              แก้ไข
            </Button>
          )}
          {row.canVoid && props.onVoid && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => props.onVoid?.(row)}
              className="h-7 px-2 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              ยกเลิก
            </Button>
          )}
        </div>
      )}
    />
  );
}
