import type { Metadata } from "next";
import { QueryProvider } from "@/providers/QueryProvider";
import { Toaster } from "@/components/common/Toaster";
import { ConfirmDialogHost } from "@/components/common/ConfirmDialog";
import { lineSeedSansTH } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chawy ERP · Workspace",
  description: "Chawy ERP operations workspace",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={lineSeedSansTH.variable}>
      <body className={lineSeedSansTH.className}>
        <QueryProvider>
          {children}
          <Toaster />
          <ConfirmDialogHost />
        </QueryProvider>
      </body>
    </html>
  );
}
