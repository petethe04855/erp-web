"use client";

import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/common/Toaster";
import { ConfirmDialogHost } from "@/components/common/ConfirmDialog";
import { toast, useToastStore } from "@/stores/toastStore";
import { confirmAction, promptAction, useConfirmStore } from "@/stores/confirmStore";

describe("Toaster & ConfirmDialogHost", () => {
  beforeEach(() => {
    useToastStore.getState().clearToasts();
    useConfirmStore.setState({ current: null });
  });

  it("renders toast notifications and dismisses them on click", async () => {
    const user = userEvent.setup();
    render(<Toaster />);

    act(() => {
      toast.success("บันทึกข้อมูลเรียบร้อย");
      toast.error("เชื่อมต่อ API ไม่สำเร็จ");
    });

    expect(screen.getByText("บันทึกข้อมูลเรียบร้อย")).toBeInTheDocument();
    expect(screen.getByText("เชื่อมต่อ API ไม่สำเร็จ")).toBeInTheDocument();

    const closeButtons = screen.getAllByRole("button", { name: "ปิดการแจ้งเตือน" });
    await user.click(closeButtons[0]);

    expect(screen.queryByText("บันทึกข้อมูลเรียบร้อย")).not.toBeInTheDocument();
    expect(screen.getByText("เชื่อมต่อ API ไม่สำเร็จ")).toBeInTheDocument();
  });

  it("resolves confirmAction promise based on user choice", async () => {
    const user = userEvent.setup();
    render(<ConfirmDialogHost />);

    let resultPromise!: Promise<boolean>;
    act(() => {
      resultPromise = confirmAction({
        title: "ยืนยันการลบ SKU",
        description: "การลบไม่สามารถย้อนกลับได้",
        confirmLabel: "ลบเลย",
        variant: "destructive",
      });
    });

    expect(screen.getByText("ยืนยันการลบ SKU")).toBeInTheDocument();
    expect(screen.getByText("การลบไม่สามารถย้อนกลับได้")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "ลบเลย" }));
    await expect(resultPromise).resolves.toBe(true);
  });

  it("resolves promptAction with user input or null when cancelled", async () => {
    const user = userEvent.setup();
    render(<ConfirmDialogHost />);

    let promptPromise!: Promise<string | null>;
    act(() => {
      promptPromise = promptAction({
        title: "ยกเลิกรายการ",
        inputLabel: "เหตุผล",
        inputPlaceholder: "ระบุเหตุผล",
        confirmLabel: "ยืนยันยกเลิก",
        variant: "destructive",
      });
    });

    const input = screen.getByPlaceholderText("ระบุเหตุผล");
    await user.type(input, "บันทึกซ้ำ");
    await user.click(screen.getByRole("button", { name: "ยืนยันยกเลิก" }));

    await expect(promptPromise).resolves.toBe("บันทึกซ้ำ");
  });
});
