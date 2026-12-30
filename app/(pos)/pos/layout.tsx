import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CHAWY POS",
  description: "เบิกสินค้า POS ตัดสต็อกตาม LOT แบบ FEFO",
};

export default function PosPageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
