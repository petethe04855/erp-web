"use client";

import { useState } from "react";
import { FormDialog } from "@/components/form/FormDialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SKUSelect } from "@/features/sku/components/SKUSelect";
import type { GoodsIssueRecord, UpdateGoodsIssueDTO } from "../types/warehouse";

const CHANNEL_OPTIONS = ["Manual", "Shopee", "TikTok", "Booth"] as const;

interface GoodsIssueEditDialogProps {
  issue: GoodsIssueRecord | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (dto: UpdateGoodsIssueDTO) => Promise<unknown>;
  isSubmitting?: boolean;
}

export function GoodsIssueEditDialog({
  issue,
  onOpenChange,
  onConfirm,
  isSubmitting,
}: GoodsIssueEditDialogProps) {
  const open = Boolean(issue);
  const [sku, setSku] = useState("");
  const [qty, setQty] = useState("1");
  const [reason, setReason] = useState("");
  const [channel, setChannel] = useState("Manual");
  const [ref, setRef] = useState("");

  const [prevIssueId, setPrevIssueId] = useState<number | null>(null);
  const currentId = issue?.id ?? null;
  if (prevIssueId !== currentId) {
    setPrevIssueId(currentId);
    if (issue) {
      setSku(issue.sku || "");
      setQty(String(issue.totalItems || 1));
      setReason(issue.reason || "");
      setChannel(issue.warehouse || "Manual");
      setRef(issue.orderNumber || "");
    }
  }

  const parsedQty = Number(qty);
  const willReissue = Boolean(
    issue &&
      (sku.trim().toUpperCase() !== (issue.sku || "").trim().toUpperCase() ||
        parsedQty !== issue.totalItems),
  );

  const channelList = CHANNEL_OPTIONS.includes(
    channel as (typeof CHANNEL_OPTIONS)[number],
  )
    ? CHANNEL_OPTIONS
    : ([...CHANNEL_OPTIONS, channel] as const);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={issue ? `แก้ไขใบเบิกสินค้า (${issue.issueNumber})` : "แก้ไขใบเบิกสินค้า"}
      description="แก้ไขข้อมูลใบเบิกสินค้า หากเปลี่ยนรหัส SKU หรือจำนวน ระบบจะคืนสต็อกเดิมและออกใบเบิกใหม่ให้อัตโนมัติ"
      isSubmitting={isSubmitting}
      onSubmit={async () => {
        if (!issue) return;
        if (!sku.trim()) {
          throw new Error("กรุณาเลือก SKU สินค้า");
        }
        if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
          throw new Error("จำนวนเบิกต้องเป็นจำนวนเต็มมากกว่า 0");
        }
        await onConfirm({
          id: issue.id,
          sku: sku.trim(),
          quantity: parsedQty,
          reason: reason.trim(),
          warehouse: channel,
          orderNumber: ref.trim(),
        });
      }}
    >
      {willReissue && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          มีการเปลี่ยนรหัส SKU หรือจำนวนเบิก — ระบบจะยกเลิกใบเบิกเดิม (คืนสต็อกและ Lot เดิม)
          และสร้างใบเบิกใหม่ด้วยค่าที่แก้ไขในขั้นตอนเดียวเพื่อเก็บประวัติสต็อกครบถ้วน
        </div>
      )}

      <SKUSelect
        value={sku}
        onChange={(val) => setSku(val)}
        showDetails={true}
        excludeBundle={true}
        searchable={true}
      />
      <label className="block text-xs font-medium">
        จำนวนเบิก
        <Input
          className="mt-2"
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          min="1"
          step="1"
          required
        />
      </label>
      <label className="block text-xs font-medium">
        เหตุผลการเบิก
        <Input
          className="mt-2"
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
      </label>
      <label className="block text-xs">
        ช่องทาง
        <Select value={channel} onChange={(e) => setChannel(e.target.value)}>
          {channelList.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Select>
      </label>
      <label className="block text-xs font-medium">
        อ้างอิงคำสั่งซื้อ
        <Input
          className="mt-2"
          type="text"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          required={channel !== "Manual"}
        />
      </label>
    </FormDialog>
  );
}
