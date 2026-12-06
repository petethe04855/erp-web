"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImageIcon, ImagePlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toastStore";

const DEFAULT_ACCEPT = "image/png,image/jpeg,image/jpg,image/webp";

function matchesImageAccept(file: File, accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  return tokens.some((token) => {
    if (token === "image/*") return mime.startsWith("image/");
    if (token.includes("/")) {
      if (mime === token) return true;
      // Handle image/jpg vs image/jpeg browser inconsistencies
      if (token === "image/jpg" && mime === "image/jpeg") return true;
      if (token === "image/jpeg" && mime === "image/jpg") return true;
      return false;
    }
    if (token.startsWith(".")) return name.endsWith(token);
    return false;
  });
}

export interface ImageDropZoneProps {
  /** Called when a valid image file is selected or dropped. */
  onFile: (file: File) => void;
  /** Optional error callback; falls back to toast.warning when omitted. */
  onError?: (message: string) => void;
  /** Accepted MIME types or extensions. Defaults to PNG/JPG/WebP. */
  accept?: string;
  /** Max file size in MB. Defaults to 5. */
  maxSizeMb?: number;
  disabled?: boolean;
  isUploading?: boolean;
  /** "card" = full dashed box; "compact" = inline drop-enabled button. */
  variant?: "card" | "compact";
  title?: string;
  hint?: string;
  compactLabel?: string;
  uploadingLabel?: string;
  className?: string;
  inputId?: string;
}

export function ImageDropZone({
  onFile,
  onError,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = 5,
  disabled = false,
  isUploading = false,
  variant = "card",
  title = "คลิกเพื่อเลือกไฟล์ หรือลากรูปมาวางที่นี่",
  hint = `PNG หรือ JPG ไม่เกิน ${maxSizeMb} MB`,
  compactLabel = "เพิ่มรูป / ลากวาง",
  uploadingLabel = "กำลังอัปโหลด...",
  className,
  inputId,
}: ImageDropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const isDisabled = disabled || isUploading;

  // Prevent browser from navigating to a dropped file if dropped outside the zone.
  useEffect(() => {
    const preventMissedDrop = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
      }
    };
    window.addEventListener("dragover", preventMissedDrop);
    window.addEventListener("drop", preventMissedDrop);
    return () => {
      window.removeEventListener("dragover", preventMissedDrop);
      window.removeEventListener("drop", preventMissedDrop);
    };
  }, []);

  const reportError = (msg: string) => {
    if (onError) onError(msg);
    else toast.warning(msg);
  };

  const processFile = (file: File | undefined) => {
    if (!file || isDisabled) return;

    if (!matchesImageAccept(file, accept)) {
      reportError("อนุญาตเฉพาะรูปภาพที่รองรับ (เช่น PNG หรือ JPG) เท่านั้น");
      return;
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      reportError(`ขนาดไฟล์เกินกำหนด (ต้องไม่เกิน ${maxSizeMb} MB)`);
      return;
    }

    onFile(file);
  };

  const dragHandlers = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current += 1;
      if (!isDisabled) setDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = isDisabled ? "none" : "copy";
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      depth.current = 0;
      setDragging(false);
      processFile(e.dataTransfer.files?.[0]);
    },
  };

  const fileInput = (
    <input
      id={inputId}
      type="file"
      accept={accept}
      disabled={isDisabled}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        processFile(file);
      }}
    />
  );

  if (variant === "compact") {
    return (
      <label
        {...dragHandlers}
        data-testid="image-drop-zone"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
          isDisabled
            ? "cursor-not-allowed border-slate-200 text-slate-400 opacity-60"
            : dragging
              ? "cursor-copy border-slate-900 bg-slate-100 text-slate-900 ring-1 ring-slate-900"
              : "cursor-pointer border-dashed border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50",
          className,
        )}
        title="คลิกเพื่อเลือกรูป หรือลากรูปมาวางที่นี่"
      >
        {isUploading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <ImagePlus className="h-3 w-3" />
        )}
        <span>{isUploading ? uploadingLabel : dragging ? "วางรูปได้เลย" : compactLabel}</span>
        {fileInput}
      </label>
    );
  }

  return (
    <label
      {...dragHandlers}
      data-testid="image-drop-zone"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors",
        isDisabled
          ? "cursor-not-allowed border-slate-200 bg-slate-100 opacity-60 dark:border-slate-700 dark:bg-slate-800"
          : dragging
            ? "cursor-copy border-slate-900 bg-slate-100/80 dark:border-slate-300 dark:bg-slate-800"
            : "cursor-pointer border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800",
        className,
      )}
    >
      {isUploading ? (
        <Loader2 className="mb-2 h-7 w-7 animate-spin text-slate-500" />
      ) : (
        <div
          className={cn(
            "mb-2 flex h-9 w-9 items-center justify-center rounded-full transition-colors",
            dragging
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300",
          )}
        >
          <ImageIcon className="h-4 w-4" />
        </div>
      )}
      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
        {isUploading ? uploadingLabel : dragging ? "วางรูปภาพได้เลย" : title}
      </span>
      {hint && !isUploading && (
        <span className="mt-1 text-[11px] text-slate-400">{hint}</span>
      )}
      {fileInput}
    </label>
  );
}
