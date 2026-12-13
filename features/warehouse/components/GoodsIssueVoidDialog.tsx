"use client";

import { useState } from "react";
import { FormDialog } from "@/components/form/FormDialog";
import { Input } from "@/components/ui/input";
import type { GoodsIssueRecord, VoidGoodsIssueDTO } from "../types/warehouse";

interface GoodsIssueVoidDialogProps {
  issue: GoodsIssueRecord | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (dto: VoidGoodsIssueDTO) => Promise<unknown>;
  isSubmitting?: boolean;
}

export function GoodsIssueVoidDialog({
  issue,
  onOpenChange,
  onConfirm,
  isSubmitting,
}: GoodsIssueVoidDialogProps) {
  const open = Boolean(issue);
  const [reason, setReason] = useState("");
  const [prevOpen, setPrevOpen] = useState(open);

  if (prevOpen && !open) {
    setPrevOpen(false);
    setReason("");
  } else if (!prevOpen && open) {
    setPrevOpen(true);
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="ยกเลิกใบเบิกสินค้า (Void)"
      description="ระบบจะเก็บประวัติใบเบิกเดิมไว้ และสร้างรายการคืนสต็อกกลับเข้าคลังให้อัตโนมัติ"
      isSubmitting={isSubmitting}
      onSubmit={async () => {
        if (!issue) return;
        const trimmed = reason.trim();
        if (!trimmed) {
          throw new Error("กรุณาระบุเหตุผลการยกเลิก");
        }
        await onConfirm({ id: issue.id, reason: trimmed });
        setReason("");
      }}
    >
      {issue && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
          <div>
            <span className="text-amber-700">ใบเบิกสินค้า:</span>{" "}
            <strong className="font-semibold">{issue.issueNumber}</strong>
          </div>
          {issue.sku && (
            <div>
              <span className="text-amber-700">รหัส SKU:</span>{" "}
              <strong className="font-semibold">{issue.sku}</strong>
            </div>
          )}
          <div>
            <span className="text-amber-700">จำนวนที่จะคืนเข้าสต็อก:</span>{" "}
            <strong className="font-semibold">+{issue.totalItems} ชิ้น</strong>
          </div>
        </div>
      )}

      <label className="block text-xs font-medium">
        เหตุผลการยกเลิก <span className="text-rose-500">*</span>
        <Input
          className="mt-2"
          type="text"
          placeholder="เช่น คีย์จำนวนผิด, เลือก SKU ผิด"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
      </label>
    </FormDialog>
  );
}
