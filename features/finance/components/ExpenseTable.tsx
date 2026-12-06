"use client";

import React, { useState } from "react";
import { isExpenseVoided, type Expense } from "../types/finance";
import { Edit2, Ban, Tag, Store, ExternalLink, Package, User as UserIcon } from "lucide-react";
import { SlipPreviewModal } from "./SlipPreviewModal";
import { promptAction } from "@/stores/confirmStore";
import { SlipThumb } from "./SlipThumb";

interface ExpenseTableProps {
  expenses: Expense[];
  isLoading: boolean;
  onEdit: (expense: Expense) => void;
  /** Void (cancel) the expense; the backend reverses its journal entry. */
  onVoid: (id: number, reason: string) => void;
}

export function ExpenseTable({ expenses, isLoading, onEdit, onVoid }: ExpenseTableProps) {
  const [selectedSlip, setSelectedSlip] = useState<{ url: string; title: string } | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-neutral-200 bg-white">
        <div className="flex items-center gap-2 text-neutral-500 text-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
          กำลังโหลดรายการค่าใช้จ่าย...
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-white p-12 text-center">
        <p className="text-sm font-medium text-neutral-900">ยังไม่มีรายการค่าใช้จ่าย</p>
        <p className="text-xs text-neutral-500 mt-1">
          คลิกปุ่ม &quot;บันทึกค่าใช้จ่าย&quot; เพื่อเพิ่มรายการค่าใช้จ่ายใหม่และลงบัญชีอัตโนมัติ
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
              <tr>
                <th className="px-4 py-3">วันที่</th>
                <th className="px-4 py-3">รหัสเอกสาร</th>
                <th className="px-4 py-3">สินค้า / รายการ</th>
                <th className="px-4 py-3">รายละเอียด</th>
                <th className="px-4 py-3 text-center">ลิ้งก์สั่งซื้อ</th>
                <th className="px-4 py-3 text-center">สลิป</th>
                <th className="px-4 py-3">หมวดหมู่</th>
                <th className="px-4 py-3">ช่องทาง</th>
                <th className="px-4 py-3">ผู้บันทึก</th>
                <th className="px-4 py-3 text-right">จำนวนเงิน</th>
                <th className="px-4 py-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {expenses.map((exp) => {
                const voided = isExpenseVoided(exp);
                return (
                <tr
                  key={exp.id}
                  className={`transition-colors ${voided ? "bg-neutral-50 text-neutral-400" : "hover:bg-neutral-50/70"}`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-neutral-600 whitespace-nowrap">
                    {exp.date}
                  </td>
                  <td className="px-4 py-3 font-mono font-medium text-xs text-neutral-900 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span className={voided ? "line-through text-neutral-400" : ""}>{exp.code}</span>
                      {voided && (
                        <span
                          className="inline-flex w-fit items-center rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-700 border border-red-200 font-sans"
                          title={[
                            exp.voided_by ? `ยกเลิกโดย ${exp.voided_by}` : "",
                            exp.voided_at ? new Date(exp.voided_at).toLocaleString("th-TH") : "",
                            exp.void_reason ? `เหตุผล: ${exp.void_reason}` : "",
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        >
                          ยกเลิกแล้ว
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-900 font-medium whitespace-nowrap">
                    {exp.product_name ? (
                      <div className="flex items-center gap-1.5">
                        <Package size={13} className="text-neutral-400 flex-shrink-0" />
                        <span className="truncate max-w-[180px]" title={exp.product_name}>
                          {exp.product_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-neutral-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600 max-w-xs truncate" title={exp.description}>
                    {exp.description || "-"}
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    {exp.purchase_url ? (
                      <a
                        href={exp.purchase_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                        title="เปิดลิ้งก์รายการที่ซื้อ"
                      >
                        <ExternalLink size={12} />
                        เปิดดู
                      </a>
                    ) : (
                      <span className="text-xs text-neutral-300">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    {exp.slip_url ? (
                      <button
                        onClick={() =>
                          setSelectedSlip({
                            url: exp.slip_url!,
                            title: `สลิปค่าใช้จ่าย ${exp.code} - ${exp.product_name || exp.description || ""}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white p-1 hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-sm transition-all"
                        title="คลิกเพื่อดูรูปภาพสลิปขนาดเต็ม"
                      >
                        <SlipThumb url={exp.slip_url} />
                        <span className="text-xs text-emerald-700 font-medium pr-1">ดูสลิป</span>
                      </button>
                    ) : (
                      <span className="text-xs text-neutral-300">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
                      <Tag size={12} />
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                      <Store size={12} />
                      {exp.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-xs text-neutral-700">
                      <UserIcon size={13} className="text-neutral-400 flex-shrink-0" />
                      <span className="truncate max-w-[120px]" title={exp.created_by || "-"}>
                        {exp.created_by || "-"}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono text-xs font-bold whitespace-nowrap ${
                      voided ? "line-through text-neutral-400" : "text-neutral-900"
                    }`}
                  >
                    ฿{exp.amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    {voided ? (
                      <span className="text-xs text-neutral-300">-</span>
                    ) : (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onEdit(exp)}
                          className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
                          title="แก้ไข (ถ้าเปลี่ยนยอด/วันที่/ช่องทาง ระบบจะกลับรายการบัญชีเดิมและลงใหม่ให้)"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const reason = await promptAction({
                              title: `ยกเลิกรายการค่าใช้จ่าย ${exp.code}`,
                              description:
                                "ระบบจะลงรายการกลับในสมุดรายวัน และเก็บรายการนี้ไว้เป็นประวัติ",
                              inputLabel: "เหตุผลการยกเลิก (ไม่บังคับ)",
                              inputPlaceholder: "ระบุเหตุผล เช่น บันทึกซ้ำ หรือ ยอดไม่ถูกต้อง",
                              confirmLabel: "ยืนยันยกเลิกรายการ",
                              variant: "destructive",
                            });
                            if (reason !== null) onVoid(exp.id, reason.trim());
                          }}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                          title="ยกเลิกรายการ"
                        >
                          <Ban size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slip Lightbox Preview Modal */}
      {selectedSlip && (
        <SlipPreviewModal
          isOpen={true}
          imageUrl={selectedSlip.url}
          title={selectedSlip.title}
          onClose={() => setSelectedSlip(null)}
        />
      )}
    </>
  );
}
