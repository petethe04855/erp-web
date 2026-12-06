"use client";

import React, { useState } from "react";
import { Download, RefreshCw, BarChart2, BookOpen, Scale, PieChart } from "lucide-react";
import {
  usePnLReport,
  useGLReport,
  useTrialBalanceReport,
  useRevenueByChannelReport,
} from "../queries/useFinanceQueries";
import { financeApi } from "../api/financeApi";
import { ReportPnLView } from "./ReportPnLView";
import { ReportGLView } from "./ReportGLView";
import { ReportTrialBalanceView } from "./ReportTrialBalanceView";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";
import { getErrorMessage } from "@/lib/errors";

type TabType = "pnl" | "gl" | "tb" | "channel";

const REPORT_TABS: { id: TabType; label: string; Icon: React.ElementType }[] = [
  { id: "pnl", label: "กำไร-ขาดทุน (P&L)", Icon: BarChart2 },
  { id: "gl", label: "แยกประเภท (GL)", Icon: BookOpen },
  { id: "tb", label: "งบทดลอง (Trial Balance)", Icon: Scale },
  { id: "channel", label: "รายได้ตามช่องทาง", Icon: PieChart },
];

export function FinanceReportsView() {
  const [activeTab, setActiveTab] = useState<TabType>("pnl");
  const [from, setFrom] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  });
  const [to, setTo] = useState(() => new Date().toISOString().split("T")[0]);
  const [channel, setChannel] = useState("all");
  const [isExporting, setIsExporting] = useState(false);

  const queryParams = {
    from: from || undefined,
    to: to || undefined,
    channel: channel !== "all" ? channel : undefined,
  };

  const pnlQuery = usePnLReport(queryParams);
  const glQuery = useGLReport({ from: from || undefined, to: to || undefined });
  const tbQuery = useTrialBalanceReport({ from: from || undefined, to: to || undefined });
  const channelQuery = useRevenueByChannelReport({
    from: from || undefined,
    to: to || undefined,
  });

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const endpoint =
        activeTab === "gl" ? "/finance/export/journal" : "/finance/export/pnl";
      const filename =
        activeTab === "gl"
          ? `general-ledger-${from}-to-${to}.xlsx`
          : `pnl-report-${from}-to-${to}.xlsx`;

      await financeApi.downloadExport(endpoint, filename, queryParams);
    } catch (err) {
      toast.error(getErrorMessage(err, "เกิดข้อผิดพลาดในการดาวน์โหลด Excel"));
    } finally {
      setIsExporting(false);
    }
  };

  const handleRefresh = () => {
    if (activeTab === "pnl") pnlQuery.refetch();
    if (activeTab === "gl") glQuery.refetch();
    if (activeTab === "tb") tbQuery.refetch();
    if (activeTab === "channel") channelQuery.refetch();
  };

  return (
    <PageContainer>
      <PageHeader
        title="รายงานทางการเงิน (Financial Reports)"
        description="รายงานกำไรขาดทุน, บัญชีแยกประเภท, งบทดลอง และรายได้แยกตามช่องทาง"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-1.5">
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
        {/* Tab & Date Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {REPORT_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === id
                    ? "bg-white font-semibold text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeTab === "pnl" && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500">ช่องทาง:</span>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-slate-900 focus:outline-none"
                >
                  <option value="all">ทั้งหมด</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Shopee">Shopee</option>
                  <option value="LINE">LINE</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500">ช่วงวันที่:</span>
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
          </div>
        </div>

        {activeTab === "pnl" && (
          <ReportPnLView report={pnlQuery.data} isLoading={pnlQuery.isLoading} />
        )}
        {activeTab === "gl" && (
          <ReportGLView rows={glQuery.data} isLoading={glQuery.isLoading} />
        )}
        {activeTab === "tb" && (
          <ReportTrialBalanceView rows={tbQuery.data} isLoading={tbQuery.isLoading} />
        )}
        {activeTab === "channel" && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-slate-900">
              สัดส่วนรายได้ตามช่องทางการขาย (Revenue by Channel)
            </h3>
            <div className="space-y-4">
              {channelQuery.data?.by_channel?.map((item) => (
                <div key={item.channel} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="font-semibold text-slate-800">{item.channel}</span>
                    <span className="tabular-nums text-slate-900">
                      ฿{item.amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })} (
                      {item.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              {(!channelQuery.data?.by_channel ||
                channelQuery.data.by_channel.length === 0) && (
                <p className="py-6 text-center text-xs text-slate-500">
                  ไม่มีข้อมูลรายได้ในช่วงเวลานี้
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
