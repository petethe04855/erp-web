"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebarStore } from "@/stores/sidebarStore";
import { useAuthStore } from "@/stores/authStore";
import { useMyPermissions } from "@/features/permissions/hooks/useMyPermissions";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
  ShoppingCart,
  Receipt,
  FileText,
  Users,
  RotateCcw,
  UserCog,
  ShoppingBag,
  Calculator,
  Settings,
  BarChart3,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  Store,
  Truck,
  BookOpen,
  PieChart,
  Video,
  DollarSign,
  MapPin,
  ShieldCheck,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  /**
   * Fixed roles for pages outside the permission matrix (owner-only pages).
   * Items without it follow the owner's role permission settings.
   */
  roles?: string[];
  /** Hide from the owner (a page that only makes sense for its own role). */
  hideForOwner?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "ภาพรวม",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      {
        label: "ลูกค้าตามจังหวัด (CRM)",
        href: "/crm/tiktok-provinces",
        icon: MapPin,
      },
    ],
  },
  {
    title: "สินค้าและคลัง",
    items: [
      // { label: "สินค้า (Products)", href: "/products", icon: Package }, // ซ่อน Product Catalog ชั่วคราว
      { label: "SKU Master", href: "/sku", icon: Layers },
      { label: "สต็อกคงคลัง (Inventory)", href: "/inventory", icon: Boxes },
      // {
      //   label: "นับของออกรายวัน",
      //   href: "/stock-out",
      //   icon: ArrowUpFromLine,
      //   roles: ["owner", "warehouse", "sales", "accountant"],
      // },
      {
        label: "รับสินค้า (Goods Receive)",
        href: "/goods-receive",
        icon: ArrowDownToLine,
      },
      {
        label: "เบิกสินค้า (Goods Issue)",
        href: "/goods-issue",
        icon: ArrowUpFromLine,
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
      },
      // {
      //   label: "ขายหน้าบูธ (Booth)",
      //   href: "/booth",
      //   icon: ShoppingBag,
      //   roles: ["owner", "sales"],
      // },
      {
        label: "ใบแจ้งหนี้ (Invoices)",
        href: "/invoices",
        icon: Receipt,
      },
      {
        label: "รับคืนสินค้า (Returns)",
        href: "/returns",
        icon: RotateCcw,
      },
      {
        label: "ลูกค้า (Customers)",
        href: "/customers",
        icon: Users,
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
      },
      {
        label: "TikTok Orders",
        href: "/tiktok-orders",
        icon: Store,
      },
      {
        label: "Live & Content",
        href: "/tiktok-live",
        icon: Video,
      },
      {
        label: "Fee Calculator",
        href: "/tiktok-calculator",
        icon: Calculator,
      },
      {
        label: "TikTok Setup",
        href: "/tiktok-setup",
        icon: Settings,
        roles: ["owner"],
      },
    ],
  },
  {
    title: "Shopee",
    items: [
      // { label: "Shopee Dashboard", href: "/shopee/dashboard", icon: BarChart3, roles: ["owner", "sales", "accountant"] },
      {
        label: "Shopee เชิงลึก",
        href: "/shopee/insights",
        icon: BarChart3,
      },
      {
        label: "Shopee Orders",
        href: "/shopee/orders",
        icon: ShoppingBag,
      },
      {
        label: "Shopee Income",
        href: "/shopee/income",
        icon: DollarSign,
      },
      {
        label: "Payout Matching",
        href: "/shopee/matching",
        icon: Calculator,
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
      },
      {
        label: "ค่าใช้จ่าย (Expenses)",
        href: "/finance/expenses",
        icon: Receipt,
      },
      {
        label: "รายงานการเงิน (Reports)",
        href: "/finance/reports",
        icon: PieChart,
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
      },
      {
        label: "สิทธิ์การเข้าถึง (Permissions)",
        href: "/role-permissions",
        icon: ShieldCheck,
        roles: ["owner"],
      },
      {
        label: "ตั้งค่าระบบ (Settings)",
        href: "/settings",
        icon: Settings,
        roles: ["owner"],
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isOpen, setOpen, isCollapsed, toggleCollapse } = useSidebarStore();
  const { user, logout } = useAuthStore();
  const perms = useMyPermissions();

  const isCurrent = (href: string) => {
    if (href === "/dashboard")
      return pathname === "/dashboard" || pathname === "/";
    return pathname.startsWith(href);
  };

  const content = (
    <div className="flex h-full flex-col justify-between overflow-hidden">
      {/* Brand Header */}
      <div>
        <div
          className={cn(
            "flex h-16 items-center border-b border-sidebar-border bg-sidebar transition-all",
            isCollapsed ? "justify-center px-2" : "justify-between px-4",
          )}
        >
          {isCollapsed ? (
            /* Collapsed: Centered Brand Icon that toggles expansion on click */
            <button
              onClick={toggleCollapse}
              className="group flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1 text-sidebar hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm ring-1 ring-white/15"
              title="ขยายเมนู (คลิกเพื่อขยาย)"
            >
              <img
                src="/chawy-mark.png"
                alt="CHAWY ERP"
                className="h-full w-full object-contain group-hover:hidden"
              />
              <ChevronRight size={18} className="hidden group-hover:block" />
            </button>
          ) : (
            /* Expanded: Brand Logo + Titles on left, Collapse button on right */
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm ring-1 ring-white/15">
                  <img
                    src="/chawy-mark.png"
                    alt="CHAWY ERP"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-bold tracking-tight text-white block leading-none truncate">
                    CHAWY ERP
                  </span>
                  <span className="text-[10px] text-sidebar-muted uppercase tracking-widest mt-0.5 block truncate">
                    Workspace v2
                  </span>
                </div>
              </Link>

              {/* Desktop collapse toggle */}
              <button
                onClick={toggleCollapse}
                className="hidden lg:flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-sidebar-hover hover:text-white transition-colors"
                title="ย่อเมนู"
              >
                <ChevronLeft size={16} />
              </button>
            </>
          )}

          {/* Mobile close button */}
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden h-8 w-8 shrink-0 flex items-center justify-center rounded-md text-slate-400 hover:bg-sidebar-hover hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav list */}
        <nav className="sidebar-scroll space-y-4 px-3 py-3 overflow-y-auto max-h-[calc(100vh-8.5rem)]">
          {NAV_SECTIONS.map((section) => {
            const userRole = (user?.role || "sales").toLowerCase();
            const visibleItems = section.items.filter((item) => {
              if (item.roles && item.roles.length > 0)
                return item.roles.includes(userRole);
              if (perms.isOwner) return !item.hideForOwner;
              // Wait for the role's permissions before showing matrix pages.
              return perms.isReady && perms.canOpenPath(item.href);
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title} className="space-y-0.5">
                {!isCollapsed && (
                  <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-sidebar-muted">
                    {section.title}
                  </div>
                )}
                {visibleItems.map((item) => {
                  const active = isCurrent(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                        active
                          ? "bg-sidebar-active text-sidebar-active-foreground font-semibold shadow-sm"
                          : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-white",
                        isCollapsed && "justify-center px-2",
                      )}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <Icon
                        size={16}
                        className={cn(
                          "shrink-0 transition-colors",
                          active
                            ? "text-sidebar-active-foreground"
                            : "text-slate-400 group-hover:text-white",
                        )}
                      />
                      {!isCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="border-t border-sidebar-border p-3 bg-sidebar">
        <div
          className={cn(
            "flex items-center justify-between rounded-lg p-2 hover:bg-sidebar-hover/60 transition-colors",
            isCollapsed && "flex-col gap-2",
          )}
        >
          {!isCollapsed && (
            <div className="flex-1 min-w-0 pr-2 overflow-hidden">
              <div className="truncate text-xs font-semibold text-white leading-tight">
                {user?.name || "ผู้ใช้งานระบบ"}
              </div>
              <div className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
                {user?.email || ""}
              </div>
            </div>
          )}
          <button
            onClick={() => logout()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-500/15 hover:text-red-400 transition-colors"
            title="ออกจากระบบ"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-screen sticky top-0 border-r border-sidebar-border bg-sidebar transition-all duration-300 shrink-0",
          isCollapsed ? "w-16" : "w-64",
        )}
      >
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile Slide-over Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {content}
      </aside>
    </>
  );
}
