"use client";

import React, { useState } from "react";
import { Download, Search, RefreshCw } from "lucide-react";
import { useJournalEntries } from "../queries/useFinanceQueries";
import { financeApi } from "../api/financeApi";
import { JournalTable } from "./JournalTable";
import { JournalDetailModal } from "./JournalDetailModal";
import type { JournalEntry } from "../types/finance";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterToolbar } from "@/components/common/FilterToolbar";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";
import { getErrorMessage } from "@/lib/errors";

const SOURCE_TYPES = [
  { value: "all", label: "ทุกประเภทเอกสาร" },
  { value: "expense", label: "Expense (ค่าใช้จ่าย)" },
  { value: "goods_receipt", label: "Goods Receipt (รับของ)" },
  { value: "order_delivery", label: "Order Delivery (ส่งสินค้า)" },
  { value: "customer_invoice", label: "Customer Invoice (ใบแจ้งหนี้)" },
  { value: "customer_payment", label: "Customer Payment (รับชำระ)" },
  { value: "sales_return", label: "Sales Return (รับคืน)" },
] as const;

export function JournalView() {
  const [page] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sourceType, setSourceType] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, refetch } = useJournalEntries({
    page,
    limit: 20,
    from: from || undefined,
    to: to || undefined,
    source_type: sourceType !== "all" ? sourceType : undefined,
    search: search || undefined,
  });

  const activeFilterCount = [
    search.trim() !== "",
    sourceType !== "all",
    from !== "",
    to !== "",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearch("");
    setSourceType("all");
    setFrom("");
    setTo("");
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await financeApi.downloadExport(
        "/finance/export/journal",
        `journal-export-${new Date().toISOString().split("T")[0]}.xlsx`,
        {
          from: from || undefined,
          to: to || undefined,
          source_type: sourceType !== "all" ? sourceType : undefined,
        },
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "เกิดข้อผิดพลาดในการดาวน์โหลด Excel"));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="สมุดรายวันทั่วไป (General Journal)"
        description="บันทึกรายการบัญชีสองด้าน (Double-Entry) อัตโนมัติจากทุกเหตุการณ์ธุรกิจ"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-1.5">
              <RefreshCw size={14} />
              รีเฟรช
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="gap-1.5"
            >
              <Download size={14} />
              {isExporting ? "กำลังส่งออก..." : "ส่งออก Excel"}
            </Button>
          </>
        }
      />

      <div className="space-y-4">
        <FilterToolbar activeFilterCount={activeFilterCount} onReset={resetFilters}>
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />
            <input
              type="text"
              placeholder="ค้นหารหัสสมุด, เอกสารอ้างอิง..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <select
            aria-label="ประเภทเอกสาร"
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            {SOURCE_TYPES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500">จาก:</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
            />
            <span className="text-xs text-slate-500">ถึง:</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </FilterToolbar>

        <JournalTable
          entries={data?.data || []}
          isLoading={isLoading}
          onSelectEntry={(entry) => setSelectedEntry(entry)}
        />

        <JournalDetailModal
          entry={selectedEntry}
          isOpen={!!selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      </div>
    </PageContainer>
  );
}
