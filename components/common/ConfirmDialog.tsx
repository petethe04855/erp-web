"use client";

import React, { useState } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConfirmStore } from "@/stores/confirmStore";

export function ConfirmDialogHost() {
  const current = useConfirmStore((s) => s.current);
  const respondConfirm = useConfirmStore((s) => s.respondConfirm);
  const respondPrompt = useConfirmStore((s) => s.respondPrompt);

  const [promptValue, setPromptValue] = useState("");
  const [prevCurrent, setPrevCurrent] = useState(current);
  if (current !== prevCurrent) {
    setPrevCurrent(current);
    setPromptValue(current?.mode === "prompt" ? current.defaultValue ?? "" : "");
  }

  const isDestructive = current?.variant === "destructive";
  const isPrompt = current?.mode === "prompt";

  const handleCancel = () => {
    if (!current) return;
    if (current.mode === "prompt") respondPrompt(null);
    else respondConfirm(false);
  };

  const handleConfirm = () => {
    if (!current) return;
    if (current.mode === "prompt") respondPrompt(promptValue);
    else respondConfirm(true);
  };

  return (
    <Dialog
      open={Boolean(current)}
      zIndex={90}
      onOpenChange={(open) => {
        if (!open) handleCancel();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div
              className={
                isDestructive
                  ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600"
                  : "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700"
              }
            >
              {isDestructive ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <HelpCircle className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-base font-semibold text-slate-900">
                {current?.title}
              </DialogTitle>
              {current?.description && (
                <DialogDescription className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                  {current.description}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>

        {isPrompt && (
          <div className="mt-2 space-y-1.5">
            {current.inputLabel && (
              <label className="block text-xs font-medium text-slate-700">
                {current.inputLabel}
              </label>
            )}
            <Input
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              placeholder={current.inputPlaceholder}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirm();
                }
              }}
              autoFocus
            />
          </div>
        )}

        <DialogFooter className="mt-4 flex flex-row justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleCancel}>
            {current?.cancelLabel || "ยกเลิก"}
          </Button>
          <Button
            type="button"
            variant={isDestructive ? "destructive" : "default"}
            size="sm"
            onClick={handleConfirm}
            autoFocus={!isPrompt}
          >
            {current?.confirmLabel || "ยืนยัน"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
