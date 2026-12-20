import { DataTable } from "@/components/common/DataTable";
import { RecordDetails } from "@/features/erp/components/RecordDetails";
import type { Order } from "../types/order";
import type { ApiPaginationMeta } from "@/types/api";

interface OrderTableProps {
  orders: Order[];
  meta: ApiPaginationMeta;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onRetry: () => void;
}

const FULFILLMENT_BADGE_CLASS: Record<string, string> = {
  SHIPPED:
    "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
  COMPLETED:
    "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
  CONFIRMED:
    "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
  PENDING:
    "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  CANCELLED:
    "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800",
};

const INVOICE_BADGE_CLASS: Record<string, { label: string; className: string }> = {
  PAID: {
    label: "ชำระแล้ว",
    className:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
  },
  UNPAID: {
    label: "ยังไม่ชำระ",
    className:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  },
  OVERDUE: {
    label: "เกินกำหนด",
    className:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800",
  },
  CANCELLED: {
    label: "ยกเลิก",
    className:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800",
  },
};

export function OrderTable(props: OrderTableProps) {
  return (
    <DataTable
      {...props}
      rows={props.orders}
      columns={[
        {
          key: "orderNumber",
          label: "ใบสั่งขาย",
          render: (row) => (
            <span className="font-medium">
              {row.orderNumber}
            </span>
          ),
        },
        { key: "customerName", label: "ลูกค้า" },
        { key: "channel", label: "ช่องทาง (Channel)" },
        { key: "orderDate", label: "วันที่" },
        { key: "totalAmount", label: "ยอดขาย", money: true },
        {
          key: "fulfillmentStatus",
          label: "สถานะ",
          render: (row) => {
            const raw = (row.fulfillmentStatus || "").trim();
            if (!raw) return "—";
            const key = raw.toUpperCase();
            const colorClass =
              FULFILLMENT_BADGE_CLASS[key] ||
              "bg-secondary text-muted-foreground border-border";
            return (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colorClass}`}
              >
                {key}
              </span>
            );
          },
        },
        {
          key: "paymentStatus",
          label: "ใบแจ้งหนี้",
          render: (row) => {
            const raw = (row.paymentStatus || "").trim();
            if (!raw || raw === "—") return "—";
            const key = raw.toUpperCase();
            const badge = INVOICE_BADGE_CLASS[key];
            return (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                  badge
                    ? badge.className
                    : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
                }`}
              >
                {badge ? badge.label : raw}
              </span>
            );
          },
        },
        { key: "createdBy", label: "ผู้สร้าง" },
      ]}
      actions={(row) => (
        <div className="flex items-center justify-end gap-2">
          <RecordDetails resource="sales-orders" id={row.id} />
        </div>
      )}
    />
  );
}
