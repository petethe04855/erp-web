"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToastStore, type ToastItem, type ToastVariant } from "@/stores/toastStore";
import { cn } from "@/lib/utils";

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; iconClass: string; Icon: React.ElementType }
> = {
  success: {
    container: "border-emerald-200 bg-white text-slate-900 shadow-lg shadow-emerald-950/5",
    iconClass: "text-emerald-600",
    Icon: CheckCircle2,
  },
  error: {
    container: "border-rose-200 bg-white text-slate-900 shadow-lg shadow-rose-950/5",
    iconClass: "text-rose-600",
    Icon: AlertCircle,
  },
  warning: {
    container: "border-amber-200 bg-white text-slate-900 shadow-lg shadow-amber-950/5",
    iconClass: "text-amber-600",
    Icon: AlertTriangle,
  },
  info: {
    container: "border-blue-200 bg-white text-slate-900 shadow-lg shadow-blue-950/5",
    iconClass: "text-blue-600",
    Icon: Info,
  },
};

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const { container, iconClass, Icon } = VARIANT_STYLES[item.variant];

  useEffect(() => {
    if (item.duration <= 0) return;
    const timer = setTimeout(() => onDismiss(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, onDismiss]);

  return (
    <div
      role={item.variant === "error" ? "alert" : "status"}
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-3.5 transition-all duration-200",
        container,
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconClass)} />
      <div className="min-w-0 flex-1 text-xs leading-relaxed">
        {item.title && <p className="font-semibold text-slate-900">{item.title}</p>}
        <p className="text-slate-700 break-words">{item.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="ปิดการแจ้งเตือน"
        className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const removeToast = useToastStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={removeToast} />
      ))}
    </div>
  );
}
