/**
 * Single source of truth for ERP route protection, breadcrumbs, and route metadata.
 * Shared between Edge proxy (proxy.ts), Header breadcrumbs, and Command Palette.
 */

export const AUTH_COOKIE = "chawy_v2_auth";

/** Routes that require an authenticated session. */
export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/crm",
  "/sku",
  "/products",
  "/inventory",
  "/orders",
  "/booth",
  "/stock-out",
  "/invoices",
  "/returns",
  "/customers",
  "/purchase-order",
  "/quotation",
  "/finance",
  "/reports",
  "/settings",
  "/users",
  "/role-permissions",
  "/goods-receive",
  "/goods-issue",
  "/my-live",
  "/shopee",
  "/tiktok-orders",
  "/tiktok-live",
  "/tiktok-setup",
  "/tiktok-calculator",
  "/change-password",
] as const;

/**
 * Routes a signed-in user should not sit on.
 * NOTE: /reset-password is intentionally excluded so mustResetPassword users
 * are not bounced in a redirect loop with SessionGuard.
 */
export const AUTH_ROUTES = ["/login", "/forgot-password"] as const;

export interface RouteMeta {
  label: string;
  section: string;
}

/** Human-readable Thai labels and sections for Breadcrumbs & Header context. */
export const ROUTE_META: Record<string, RouteMeta> = {
  "/dashboard": { label: "Dashboard", section: "ภาพรวม" },
  "/crm/tiktok-provinces": { label: "ลูกค้าตามจังหวัด (CRM)", section: "ภาพรวม" },
  "/crm": { label: "CRM", section: "ภาพรวม" },
  "/sku": { label: "SKU Master", section: "สินค้าและคลัง" },
  "/products": { label: "สินค้า (Products)", section: "สินค้าและคลัง" },
  "/inventory": { label: "สต็อกคงคลัง (Inventory)", section: "สินค้าและคลัง" },
  "/goods-receive": { label: "รับสินค้า (Goods Receive)", section: "สินค้าและคลัง" },
  "/goods-issue": { label: "เบิกสินค้า (Goods Issue)", section: "สินค้าและคลัง" },
  "/orders": { label: "คำสั่งซื้อ (Orders)", section: "การขายและลูกค้า" },
  "/invoices": { label: "ใบแจ้งหนี้ (Invoices)", section: "การขายและลูกค้า" },
  "/returns": { label: "รับคืนสินค้า (Returns)", section: "การขายและลูกค้า" },
  "/customers": { label: "ลูกค้า (Customers)", section: "การขายและลูกค้า" },
  "/quotation": { label: "ใบเสนอราคา (Quotation)", section: "การขายและลูกค้า" },
  "/purchase-order": { label: "สั่งซื้อ (Purchase Order)", section: "การจัดซื้อ" },
  "/my-live": { label: "บันทึกและรายได้ของฉัน", section: "TikTok Shop" },
  "/tiktok-orders": { label: "TikTok Orders", section: "TikTok Shop" },
  "/tiktok-live": { label: "Live & Content", section: "TikTok Shop" },
  "/tiktok-calculator": { label: "Fee Calculator", section: "TikTok Shop" },
  "/tiktok-setup": { label: "TikTok Setup", section: "TikTok Shop" },
  "/shopee/insights": { label: "Shopee เชิงลึก", section: "Shopee" },
  "/shopee/orders": { label: "Shopee Orders", section: "Shopee" },
  "/shopee/income": { label: "Shopee Income", section: "Shopee" },
  "/shopee/matching": { label: "Payout Matching", section: "Shopee" },
  "/shopee": { label: "Shopee", section: "Shopee" },
  "/finance/journal": { label: "สมุดรายวัน (Journal)", section: "การเงินและบัญชี" },
  "/finance/expenses": { label: "ค่าใช้จ่าย (Expenses)", section: "การเงินและบัญชี" },
  "/finance/reports": { label: "รายงานการเงิน (Reports)", section: "การเงินและบัญชี" },
  "/finance": { label: "การเงินและบัญชี", section: "การเงินและบัญชี" },
  "/reports": { label: "รายงานเดิม (Legacy Reports)", section: "รายงานและระบบ" },
  "/users": { label: "จัดการผู้ใช้งาน (Users)", section: "รายงานและระบบ" },
  "/role-permissions": { label: "สิทธิ์การเข้าถึง (Permissions)", section: "รายงานและระบบ" },
  "/settings": { label: "ตั้งค่าระบบ (Settings)", section: "รายงานและระบบ" },
  "/change-password": { label: "เปลี่ยนรหัสผ่าน", section: "บัญชีผู้ใช้" },
};

/** Resolves the most specific route metadata matching a pathname. */
export function resolveRouteMeta(pathname: string): RouteMeta | null {
  if (!pathname || pathname === "/") return ROUTE_META["/dashboard"];
  if (ROUTE_META[pathname]) return ROUTE_META[pathname];

  // Match longest prefix first (e.g., /finance/expenses/123 -> /finance/expenses)
  const keys = Object.keys(ROUTE_META).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (pathname === key || pathname.startsWith(`${key}/`)) {
      return ROUTE_META[key];
    }
  }
  return null;
}
