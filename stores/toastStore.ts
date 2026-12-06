import { create } from "zustand";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastState {
  toasts: ToastItem[];
  addToast: (input: Omit<ToastItem, "id" | "duration"> & { duration?: number }) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

let toastSeq = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: ({ title, message, variant, duration }) => {
    const id = `toast-${++toastSeq}-${Date.now()}`;
    const resolvedDuration = duration ?? (variant === "error" ? 5500 : 3800);
    set((state) => ({
      toasts: [...state.toasts.slice(-4), { id, title, message, variant, duration: resolvedDuration }],
    }));
    return id;
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

/** Imperative toast helper usable from both components and non-React callbacks. */
export const toast = {
  success: (message: string, title?: string) =>
    useToastStore.getState().addToast({ variant: "success", message, title }),
  error: (message: string, title?: string) =>
    useToastStore.getState().addToast({ variant: "error", message, title }),
  warning: (message: string, title?: string) =>
    useToastStore.getState().addToast({ variant: "warning", message, title }),
  info: (message: string, title?: string) =>
    useToastStore.getState().addToast({ variant: "info", message, title }),
};
