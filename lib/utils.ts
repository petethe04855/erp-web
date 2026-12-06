import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  const val = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(val)) return "0.00";
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatThaiDateTime(
  dateInput?: string | Date | null,
  options?: { includeTime?: boolean }
): string {
  if (!dateInput) return "-";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return "-";

  const includeTime = options?.includeTime ?? true;

  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(includeTime && {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  }).format(d);
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function getImageUrl(path?: string | null): string {
  if (!path) return "";
  const trimmed = path.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  if (trimmed.startsWith("data:")) {
    return SAFE_DATA_IMAGE_RE.test(trimmed) ? trimmed : "";
  }
  // Reject dangerous URI schemes like javascript: or vbscript:
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return "";
  }

  const configured = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  const origin = configured.replace(/\/api(?:\/v1)?\/?$/, "").replace(/\/$/, "");
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${origin}${cleanPath}`;
}

/**
 * Validates that an external URL (e.g. OAuth authorization URL) uses HTTPS
 * before opening or redirecting the browser to it.
 */
export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validates and sanitizes internal redirect URLs to prevent open redirect vulnerabilities (WEB-TS-01).
 * Rejects protocol-relative URLs (e.g., `//evil.com`), backslashes, control characters, or external origins.
 */
export function sanitizeRedirectPath(path: string | null | undefined, defaultPath: string = "/dashboard"): string {
  if (!path || typeof path !== "string") {
    return defaultPath;
  }
  const trimmed = path.trim();
  // Must start with exactly one '/' and not contain backslashes or protocol-relative '//'
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return defaultPath;
  }
  try {
    // Parse using dummy base to ensure origin matches and pathname is legitimate
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return defaultPath;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return defaultPath;
  }
}
