"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { useBoothFeedback } from "@/features/booth/components/BoothFeedback";
import { warehouseApi } from "@/features/warehouse/api/warehouseApi";
import { useStockOutSync } from "../hooks/useStockOutSync";
import { bangkokDay, pendingBySku } from "../lib/queue";
import { useStockOutStream } from "../hooks/useStockOutStream";
import {
  pollMs,
  STOCKOUT_KEYS,
  useReviewBatchMutation,
  useStockOutBatchesQuery,
  useStockOutConfigQuery,
  useStockOutSummaryQuery,
  useVoidBatchMutation,
} from "../queries/stockoutQueries";
import type { StockOutBatch } from "../types/stockout";
import { CountView, displayBoxes } from "./CountView";
import { TodayView } from "./TodayView";
import { HistoryView } from "./HistoryView";
import { SettingsView } from "./SettingsView";
import b from "@/features/booth/components/booth.module.css";
import s from "./stockout.module.css";

type Tab = "count" | "today" | "history" | "settings";

const dayLabel = () =>
  new Date().toLocaleDateString("th-TH", {
    timeZone: "Asia/Bangkok",
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const buildBoothOrderRef = (d = new Date()): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00";
  return `BOOTH-${get("year")}${get("month")}${get("day")}-${get("hour")}${get("minute")}${get("second")}`;
};

interface StockOutAppProps {
  /** "stockout" uses /stock-outs (FEFO + offline queue); "goods-issue" creates /goods-issues directly. */
  mode?: "stockout" | "goods-issue";
  title?: string;
}

/** CHAWY daily stock-out count: count, today, history and (owner) settings. */
export function StockOutApp({
  mode = "stockout",
  title = "นับของออก",
}: StockOutAppProps) {
  const isGoodsIssue = mode === "goods-issue";
  const user = useAuthStore((st) => st.user);
  const logout = useAuthStore((st) => st.logout);
  const client = useQueryClient();
  const role = (user?.role || "").toLowerCase();
  const isOwner = role === "owner";
  const [tab, setTab] = useState<Tab>("count");
  const [isSavingIssue, setIsSavingIssue] = useState(false);
  const today = bangkokDay(new Date());

  const streamLive = useStockOutStream(tab !== "settings");
  const poll = pollMs(streamLive);
  const configQ = useStockOutConfigQuery();
  const summaryQ = useStockOutSummaryQuery(
    today,
    tab === "count" || tab === "today" ? poll : false,
  );
  const batchesQ = useStockOutBatchesQuery(
    today,
    tab === "today" ? poll : false,
  );
  const sync = useStockOutSync();
  const voidM = useVoidBatchMutation();
  const reviewM = useReviewBatchMutation();
  const fb = useBoothFeedback();

  const pending = useMemo(
    () => (isGoodsIssue ? {} : pendingBySku(sync.queue, today)),
    [isGoodsIssue, sync.queue, today],
  );
  const boxes = useMemo(
    () => displayBoxes(summaryQ.data, pending),
    [summaryQ.data, pending],
  );
  const canVoidOlder =
    isOwner || !!configQ.data?.config.voidRoles.includes(role);

  const signOut = () => {
    client.clear();
    logout();
  };

  const onSave = async (
    lines: { skuId: number; qty: number }[],
    label: string,
    reason?: string,
  ) => {
    if (isGoodsIssue) {
      const issueReason = reason?.trim() ?? "";
      if (!issueReason) {
        fb.show({
          tone: "error",
          message: "ยังไม่ได้กรอกเหตุผลการเบิก",
        });
        return;
      }
      const boxById = new Map(boxes.map((x) => [x.skuId, x]));
      const orderRef = buildBoothOrderRef();
      setIsSavingIssue(true);
      try {
        for (const l of lines) {
          const box = boxById.get(l.skuId);
          if (!box?.skuCode) {
            throw new Error(`ไม่พบรหัส SKU สำหรับ ${box?.name ?? l.skuId}`);
          }
          await warehouseApi.createGoodsIssue({
            sku: box.skuCode,
            quantity: l.qty,
            reason: issueReason,
            warehouse: "Booth",
            orderNumber: orderRef,
          });
        }
        client.invalidateQueries({ queryKey: STOCKOUT_KEYS.all });
        client.invalidateQueries({ queryKey: ["warehouse", "goods-issues"] });
        client.invalidateQueries({ queryKey: ["inventory"] });
        fb.show({
          tone: "ok",
          message: `เบิกออกบูธผ่าน Goods Issue แล้ว ${label} (${orderRef})`,
        });
      } catch (e) {
        const raw = e instanceof Error ? e.message : "";
        const friendly = raw.includes("insufficient total stock") || raw.includes("insufficient available stock") || raw.includes("Stock not found")
          ? `สินค้าหมด หรือสต็อกไม่พอสำหรับเบิกออก (${raw})`
          : raw || "บันทึก Goods Issue ไม่สำเร็จ";
        fb.show({
          tone: "error",
          message: friendly,
        });
        throw e;
      } finally {
        setIsSavingIssue(false);
      }
      return;
    }

    const clientId = sync.save(lines);
    fb.show({
      tone: "ok",
      message: `บันทึกออกแล้ว ${label}`,
      action: {
        label: "ยกเลิกรอบนี้",
        run: () =>
          sync.undo(clientId).then(
            () =>
              fb.show({
                tone: "info",
                message: "ยกเลิกรอบนี้แล้ว คืนของเข้า LOT เดิม",
              }),
            (e) =>
              fb.show({
                tone: "error",
                message: e instanceof Error ? e.message : "ยกเลิกไม่สำเร็จ",
              }),
          ),
      },
    });
  };

  const onVoid = (batch: StockOutBatch) =>
    fb.ask(
      `ยกเลิกรอบ ${batch.batchNo} (${batch.totalQty} รายการ) ? ของจะคืนเข้า LOT เดิม`,
      async () => {
        try {
          await voidM.mutateAsync(batch.id);
          fb.show({ tone: "info", message: `ยกเลิก ${batch.batchNo} แล้ว` });
        } catch (e) {
          fb.show({
            tone: "error",
            message: e instanceof Error ? e.message : "ยกเลิกไม่สำเร็จ",
          });
        }
      },
      "ยกเลิกรอบ",
    );

  const onReview = async (batch: StockOutBatch, note: string) => {
    try {
      await reviewM.mutateAsync({ id: batch.id, note });
      fb.show({ tone: "ok", message: `ตรวจ ${batch.batchNo} แล้ว` });
    } catch (e) {
      fb.show({
        tone: "error",
        message: e instanceof Error ? e.message : "บันทึกไม่สำเร็จ",
      });
    }
  };

  const syncBadge = isGoodsIssue
    ? summaryQ.isError && !summaryQ.data
      ? { text: "เชื่อมต่อ ERP ไม่ได้", cls: s.syncOffline }
      : isSavingIssue
        ? { text: "กำลังบันทึก Goods Issue…", cls: "" }
        : { text: "ตัดผ่าน Goods Issue", cls: s.syncOk }
    : sync.status === "offline" || (summaryQ.isError && !summaryQ.data)
      ? {
          text: `ออฟไลน์ · เก็บในเครื่องก่อน${sync.unsent ? ` (${sync.unsent} รอบยังไม่ส่ง)` : ""}`,
          cls: s.syncOffline,
        }
      : sync.unsent
        ? { text: `กำลังส่ง ${sync.unsent} รอบ…`, cls: "" }
        : { text: streamLive ? "ซิงค์แล้ว · สด" : "ซิงค์แล้ว", cls: s.syncOk };

  const tabs: { id: Tab; label: string }[] = [
    { id: "count", label: "นับออก" },
    {
      id: "today",
      label: summaryQ.data?.pendingReview
        ? `วันนี้ (${summaryQ.data.pendingReview})`
        : "วันนี้",
    },
    { id: "history", label: "ย้อนหลัง" },
    ...(isOwner ? [{ id: "settings" as Tab, label: "ตั้งค่า" }] : []),
  ];

  let body: React.ReactNode;
  if (configQ.isLoading || (summaryQ.isLoading && !summaryQ.data)) {
    body = <div className={`${b.panel} ${b.empty}`}>กำลังโหลด…</div>;
  } else if (!configQ.data) {
    body = (
      <div className={`${b.panel} ${b.errorBox}`}>
        โหลดตั้งค่าไม่ได้:{" "}
        {configQ.error instanceof Error
          ? configQ.error.message
          : "ไม่ทราบสาเหตุ"}{" "}
        <button
          type="button"
          className={b.smallBtn}
          onClick={() => configQ.refetch()}
        >
          ลองใหม่
        </button>
      </div>
    );
  } else if (tab === "today") {
    body = (
      <TodayView
        boxes={boxes}
        batches={batchesQ.data ?? []}
        isOwner={isOwner}
        canVoid={canVoidOlder}
        onVoid={onVoid}
        onReview={onReview}
      />
    );
  } else if (tab === "history") {
    body = <HistoryView boxes={configQ.data.config.boxes} />;
  } else if (tab === "settings" && isOwner) {
    body = (
      <SettingsView
        key={configQ.data.updatedAt ?? "new"}
        view={configQ.data}
        onSaved={(m) => fb.show({ tone: "ok", message: m })}
        onError={(m) => fb.show({ tone: "error", message: m })}
      />
    );
  } else {
    body = (
      <CountView
        boxes={boxes}
        onSave={onSave}
        failed={isGoodsIssue ? [] : sync.failed}
        onDiscard={sync.discard}
        isSaving={isSavingIssue}
        showReason={isGoodsIssue}
        enforceStock={isGoodsIssue}
        onStockAlert={(message) => fb.show({ tone: "error", message })}
      />
    );
  }

  return (
    <div className={b.pos}>
      <header className={b.topbar}>
        <h1 className={b.brand}>
          {title} · {dayLabel()}
        </h1>
        <nav className={b.tabs} aria-label="เมนูนับของออก">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={b.tab}
              aria-current={tab === t.id}
              onClick={() => {
                fb.hide();
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className={b.barUser}>
          <span className={`${b.status} ${syncBadge.cls}`} role="status">
            {syncBadge.text}
          </span>
          <span>{user?.name || user?.email}</span>
          {isOwner && (
            <Link href="/dashboard" className={b.barBtn}>
              ไป ERP
            </Link>
          )}
          <button type="button" className={b.barBtn} onClick={signOut}>
            ออกจากระบบ
          </button>
        </div>
      </header>
      {!sync.storageOk && (
        <div className={b.notice}>
          เครื่องนี้เก็บข้อมูลในเครื่องไม่ได้ (อาจเปิดโหมดส่วนตัว) ถ้าเน็ตหลุด
          รอบที่บันทึกอาจหาย
        </div>
      )}
      <main className={b.main}>{body}</main>
      {fb.node}
    </div>
  );
}
