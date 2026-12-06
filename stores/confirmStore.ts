import { create } from "zustand";

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
}

export interface PromptOptions extends ConfirmOptions {
  inputLabel?: string;
  inputPlaceholder?: string;
  defaultValue?: string;
}

interface ActiveConfirm extends ConfirmOptions {
  mode: "confirm";
  resolve: (confirmed: boolean) => void;
}

interface ActivePrompt extends PromptOptions {
  mode: "prompt";
  resolve: (value: string | null) => void;
}

type ActiveDialog = ActiveConfirm | ActivePrompt;

interface ConfirmState {
  current: ActiveDialog | null;
  openConfirm: (options: ConfirmOptions) => Promise<boolean>;
  openPrompt: (options: PromptOptions) => Promise<string | null>;
  respondConfirm: (confirmed: boolean) => void;
  respondPrompt: (value: string | null) => void;
}

function dismissPrevious(prev: ActiveDialog | null) {
  if (!prev) return;
  if (prev.mode === "confirm") prev.resolve(false);
  else prev.resolve(null);
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  current: null,
  openConfirm: (options) => {
    dismissPrevious(get().current);
    return new Promise<boolean>((resolve) => {
      set({ current: { ...options, mode: "confirm", resolve } });
    });
  },
  openPrompt: (options) => {
    dismissPrevious(get().current);
    return new Promise<string | null>((resolve) => {
      set({ current: { ...options, mode: "prompt", resolve } });
    });
  },
  respondConfirm: (confirmed) => {
    const current = get().current;
    if (current && current.mode === "confirm") {
      set({ current: null });
      current.resolve(confirmed);
    }
  },
  respondPrompt: (value) => {
    const current = get().current;
    if (current && current.mode === "prompt") {
      set({ current: null });
      current.resolve(value);
    }
  },
}));

/** Imperative async confirmation dialog helper replacing native `window.confirm()`. */
export function confirmAction(options: ConfirmOptions | string): Promise<boolean> {
  if (typeof options === "string") {
    return useConfirmStore.getState().openConfirm({
      title: "ยืนยันการทำรายการ",
      description: options,
    });
  }
  return useConfirmStore.getState().openConfirm(options);
}

/** Imperative async prompt dialog helper replacing native `window.prompt()`. */
export function promptAction(options: PromptOptions): Promise<string | null> {
  return useConfirmStore.getState().openPrompt(options);
}
