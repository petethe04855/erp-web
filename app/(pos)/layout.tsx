import type { Metadata } from "next";
import { SessionGuard } from "@/features/auth/components/SessionGuard";

export const metadata: Metadata = {
  title: "CHAWY POS",
  description: "เบิกสินค้า POS ตัดสต็อกจาก Inventory",
};

/**
 * The POS screen runs on its own, like erp-expense-upload: no ERP sidebar
 * or header, full screen for a tablet or phone. Shares the main ERP
 * session via SessionGuard so users don't have to log in twice.
 */
export default function PosLayout({ children }: { children: React.ReactNode }) {
  return <SessionGuard>{children}</SessionGuard>;
}
