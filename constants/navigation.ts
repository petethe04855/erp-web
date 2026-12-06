import type React from "react";
import {
  LayoutDashboard,
  Layers,
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
  ShoppingCart,
  Receipt,
  Users,
  RotateCcw,
  UserCog,
  ShoppingBag,
  Calculator,
  Settings,
  BarChart3,
  Store,
  Truck,
  BookOpen,
  PieChart,
  Video,
  DollarSign,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  /** Optional English/Thai search keywords for Command Palette. */
  keywords?: string[];
  /** Fixed roles for pages outside the permission matrix (owner-only pages). */
  roles?: string[];
  /** Hide from the owner (a page that only makes sense for its own role). */
  hideForOwner?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "ภาพรวม",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        keywords: ["ภาพรวม", "สรุป", "ยอดขาย", "home"],
      },
      {
        label: "ลูกค้าตามจังหวัด (CRM)",
        href: "/crm/tiktok-provinces",
        icon: MapPin,
        keywords: ["จังหวัด", "แผนที่", "crm", "ลูกค้า"],
      },
    ],
  },
  {
    title: "สินค้าและคลัง",
    items: [
      {
        label: "SKU Master",
        href: "/sku",
        icon: Layers,
        keywords: ["สินค้า", "รหัสสินค้า", "ต้นทุน", "สูตร"],
      },
      {
        label: "สต็อกคงคลัง (Inventory)",
        href: "/inventory",
        icon: Boxes,
        keywords: ["คลังสินค้า", "คงเหลือ", "stock"],
      },
      {
        label: "รับสินค้า (Goods Receive)",
        href: "/goods-receive",
        icon: ArrowDownToLine,
        keywords: ["รับเข้า", "gr", "คลัง"],
      },
      {
        label: "เบิกสินค้า (Goods Issue)",
        href: "/goods-issue",
        icon: ArrowUpFromLine,
        keywords: ["เบิกออก", "gi", "ตัดสต็อก"],
      },
    ],
  },
  {
    title: "การขายและลูกค้า",
    items: [
      {
        label: "คำสั่งซื้อ (Orders)",
        href: "/orders",
        icon: ShoppingCart,
        keywords: ["ออเดอร์", "ใบสั่งขาย", "so"],
      },
      {
        label: "ใบแจ้งหนี้ (Invoices)",
        href: "/invoices",
        icon: Receipt,
        keywords: ["บิล", "inv", "ชำระเงิน"],
      },
      {
        label: "รับคืนสินค้า (Returns)",
        href: "/returns",
        icon: RotateCcw,
        keywords: ["คืนของ", "ตีกลับ", "rma"],
      },
      {
        label: "ลูกค้า (Customers)",
        href: "/customers",
        icon: Users,
        keywords: ["รายชื่อลูกค้า", "contact"],
      },
    ],
  },
  {
    title: "การจัดซื้อ",
    items: [
      {
        label: "สั่งซื้อ (Purchase Order)",
        href: "/purchase-order",
        icon: Truck,
        keywords: ["po", "ใบสั่งซื้อ", "ซัพพลายเออร์"],
      },
    ],
  },
  {
    title: "TikTok Shop",
    items: [
      {
        label: "บันทึกและรายได้ของฉัน",
        href: "/my-live",
        icon: Video,
        hideForOwner: true,
        keywords: ["ไลฟ์", "ค่าคอม", "live"],
      },
      {
        label: "TikTok Orders",
        href: "/tiktok-orders",
        icon: Store,
        keywords: ["ออเดอร์ tiktok"],
      },
      {
        label: "Live & Content",
        href: "/tiktok-live",
        icon: Video,
        keywords: ["ตารางไลฟ์", "คอนเทนต์", "payroll"],
      },
      {
        label: "Fee Calculator",
        href: "/tiktok-calculator",
        icon: Calculator,
        keywords: ["คำนวณค่าธรรมเนียม", "กำไร"],
      },
      {
        label: "TikTok Setup",
        href: "/tiktok-setup",
        icon: Settings,
        roles: ["owner"],
        keywords: ["เชื่อมต่อ", "oauth", "api"],
      },
    ],
  },
  {
    title: "Shopee",
    items: [
      {
        label: "Shopee เชิงลึก",
        href: "/shopee/insights",
        icon: BarChart3,
        keywords: ["วิเคราะห์", "insight"],
      },
      {
        label: "Shopee Orders",
        href: "/shopee/orders",
        icon: ShoppingBag,
        keywords: ["ออเดอร์ shopee"],
      },
      {
        label: "Shopee Income",
        href: "/shopee/income",
        icon: DollarSign,
        keywords: ["รายได้ shopee"],
      },
      {
        label: "Payout Matching",
        href: "/shopee/matching",
        icon: Calculator,
        keywords: ["กระทบยอด", "โอนเงิน"],
      },
    ],
  },
  {
    title: "การเงินและบัญชี",
    items: [
      {
        label: "สมุดรายวัน (Journal)",
        href: "/finance/journal",
        icon: BookOpen,
        keywords: ["บัญชี", "เดบิต", "เครดิต"],
      },
      {
        label: "ค่าใช้จ่าย (Expenses)",
        href: "/finance/expenses",
        icon: Receipt,
        keywords: ["รายจ่าย", "บิลค่าใช้จ่าย"],
      },
      {
        label: "รายงานการเงิน (Reports)",
        href: "/finance/reports",
        icon: PieChart,
        keywords: ["งบกำไรขาดทุน", "p&l", "กระแสเงินสด"],
      },
    ],
  },
  {
    title: "รายงานและระบบ",
    items: [
      {
        label: "รายงานเดิม (Legacy Reports)",
        href: "/reports",
        icon: BarChart3,
      },
      {
        label: "จัดการผู้ใช้งาน (Users)",
        href: "/users",
        icon: UserCog,
        roles: ["owner"],
        keywords: ["พนักงาน", "บัญชีผู้ใช้"],
      },
      {
        label: "สิทธิ์การเข้าถึง (Permissions)",
        href: "/role-permissions",
        icon: ShieldCheck,
        roles: ["owner"],
        keywords: ["role", "rbac", "สิทธิ์"],
      },
      {
        label: "ตั้งค่าระบบ (Settings)",
        href: "/settings",
        icon: Settings,
        roles: ["owner"],
        keywords: ["บริษัท", "ค่าเริ่มต้น"],
      },
    ],
  },
];

export interface NavPermissionContext {
  role?: string | null;
  isOwner: boolean;
  isReady: boolean;
  canOpenPath: (path: string) => boolean;
}

/** Filters navigation sections according to the current user's role & permission matrix. */
export function filterNavSections(ctx: NavPermissionContext): NavSection[] {
  const userRole = (ctx.role || "sales").toLowerCase();
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (item.roles && item.roles.length > 0) {
        return item.roles.includes(userRole);
      }
      if (ctx.isOwner) return !item.hideForOwner;
      return ctx.isReady && ctx.canOpenPath(item.href);
    }),
  })).filter((section) => section.items.length > 0);
}
