"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Download, Search, RefreshCw, DollarSign, Tag } from "lucide-react";
import { useExpenses, useExpenseMutations } from "../queries/useFinanceQueries";
import { financeApi } from "../api/financeApi";
import { ExpenseTable } from "./ExpenseTable";
import { ExpenseModal } from "./ExpenseModal";
import {
  isExpenseVoided,
  type Expense,
  type CreateExpenseDTO,
} from "../types/finance";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterToolbar } from "@/components/common/FilterToolbar";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";
import { getErrorMessage } from "@/lib/errors";

const EXPENSE_CATEGORIES = [
  "ค่าโฆษณา",
  "ค่าธรรมเนียมแพลตฟอร์ม",
  "ต้นทุนขาย/วัตถุดิบ",
  "ค่าใช้จ่ายในการบริหาร",
  "ค่าขนส่ง",
  "ค่าแรง/เงินเดือน",
  "อื่นๆ",
] as const;

const EXPENSE_CHANNELS = ["ทั่วไป", "TikTok", "Shopee", "LINE", "Manual"] as const;

export function ExpensesView() {
  const searchParams = useSearchParams();
  const [page] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [category, setCategory] = useState("all");
  const [channel, setChannel] = useState("all");
  // ?search=EXP-... lets the General Journal deep-link to one expense.
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, refetch } = useExpenses({
    page,
    limit: 20,
    from: from || undefined,
    to: to || undefined,
    category: category !== "all" ? category : undefined,
    channel: channel !== "all" ? channel : undefined,
    search: search || undefined,
  });

  const { createExpense, updateExpense, voidExpense, isCreating, isUpdating } =
    useExpenseMutations();

  const activeFilterCount = [
    search.trim() !== "",
    category !== "all",
    channel !== "all",
    from !== "",
    to !== "",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setChannel("all");
    setFrom("");
    setTo("");
  };

  const handleCreateOrUpdate = async (dto: CreateExpenseDTO) => {
    if (editingExpense) {
      await updateExpense({ id: editingExpense.id, data: dto });
      toast.success("อัปเดตรายการค่าใช้จ่ายแล้ว");
    } else {
      await createExpense(dto);
      toast.success("บันทึกรายการค่าใช้จ่ายแล้ว");
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await financeApi.downloadExport(
        "/finance/export/expenses",
        `expenses-export-${new Date().toISOString().split("T")[0]}.xlsx`,
        {
          from: from || undefined,
          to: to || undefined,
          category: category !== "all" ? category : undefined,
          channel: channel !== "all" ? channel : undefined,
        },
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "เกิดข้อผิดพลาดในการดาวน์โหลด Excel"));
    } finally {
      setIsExporting(false);
    }
  };

  const totalAmount =
    data?.data?.reduce(
      (sum, e) => (isExpenseVoided(e) ? sum : sum + (e.amount || 0)),
      0,
    ) || 0;

  return (
    <PageContainer>
      <PageHeader
        title="บันทึกค่าใช้จ่าย (Expenses)"
        description="จัดการค่าใช้จ่ายรายหมวดหมู่/ช่องทาง พร้อมบันทึกลงสมุดรายวันอัตโนมัติ"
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
            <Button
              size="sm"
              onClick={() => {
                setEditingExpense(null);
                setIsModalOpen(true);
              }}
              className="gap-1.5"
            >
              <Plus size={15} />
              บันทึกค่าใช้จ่าย
            </Button>
          </>
        }
      />

      <div className="space-y-4">
        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="rounded-lg bg-rose-50 p-3 text-rose-600">
              <DollarSign size={20} />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500">
                ยอดค่าใช้จ่ายรวม (ในหน้านี้)
              </span>
              <div className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">
                ฿{totalAmount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Tag size={20} />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500">
                จำนวนรายการทั้งหมด
              </span>
              <div className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">
                {(data?.meta?.total || data?.data?.length || 0).toLocaleString("th-TH")} รายการ
              </div>
            </div>
          </div>
        </div>

        {/* Standard Filter Toolbar */}
        <FilterToolbar activeFilterCount={activeFilterCount} onReset={resetFilters}>
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />
            <input
              type="text"
              placeholder="ค้นหารหัส, สินค้า, ผู้รับเงิน, เลขที่บิล..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <select
            aria-label="หมวดหมู่ค่าใช้จ่าย"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            <option value="all">ทุกหมวดหมู่</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="ช่องทาง"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            <option value="all">ทุกช่องทาง</option>
            {EXPENSE_CHANNELS.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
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

        <ExpenseTable
          expenses={data?.data || []}
          isLoading={isLoading}
          onEdit={(exp) => {
            setEditingExpense(exp);
            setIsModalOpen(true);
          }}
          onVoid={async (id, reason) => {
            try {
              await voidExpense({ id, reason });
              toast.success("ยกเลิกรายการค่าใช้จ่ายและกลับรายการบัญชีแล้ว");
            } catch (err) {
              toast.error(getErrorMessage(err, "ยกเลิกรายการไม่สำเร็จ"));
            }
          }}
        />
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialData={editingExpense}
        isLoading={isCreating || isUpdating}
      />
    </PageContainer>
  );
}
