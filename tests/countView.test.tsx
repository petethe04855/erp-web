import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CountView, type DisplayBox } from "@/features/stockout/components/CountView";

const SAMPLE_BOXES: DisplayBox[] = [
  {
    skuId: 101,
    skuCode: "SKU-001",
    name: "ชาเขียว",
    kind: "flavor",
    group: "",
    unit: "กล่อง",
    color: "#2f6f4e",
    image: "",
    onHand: 10,
    outToday: 0,
    lowStock: 2,
    low: false,
    lot: null,
    missing: false,
    outShown: 0,
    onHandShown: 10,
    lowShown: false,
  },
];

describe("CountView reason validation", () => {
  it("blocks save and shows alert when showReason is true and reason is empty or whitespace", () => {
    const onSave = vi.fn();
    const onStockAlert = vi.fn();

    render(
      <CountView
        boxes={SAMPLE_BOXES}
        onSave={onSave}
        failed={[]}
        onDiscard={vi.fn()}
        showReason={true}
        onStockAlert={onStockAlert}
      />,
    );

    // Add 1 item
    fireEvent.click(screen.getAllByRole("button", { name: /เพิ่ม ชาเขียว \(รอบนี้ 0\)/i })[0]);

    // Click save without reason
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));

    expect(onSave).not.toHaveBeenCalled();
    expect(onStockAlert).toHaveBeenCalledWith("ยังไม่ได้กรอกเหตุผลการเบิก");
    expect(screen.getByRole("alert")).toHaveTextContent("ยังไม่ได้กรอกเหตุผลการเบิก");

    // Whitespace-only still blocks save
    const textarea = screen.getByPlaceholderText(/เช่น ออกบูธ/i);
    fireEvent.change(textarea, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("ยังไม่ได้กรอกเหตุผลการเบิก");
  });

  it("clears error on typing and calls onSave with trimmed reason", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <CountView
        boxes={SAMPLE_BOXES}
        onSave={onSave}
        failed={[]}
        onDiscard={vi.fn()}
        showReason={true}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: /เพิ่ม ชาเขียว \(รอบนี้ 0\)/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("ยังไม่ได้กรอกเหตุผลการเบิก");

    const textarea = screen.getByPlaceholderText(/เช่น ออกบูธ/i);
    fireEvent.change(textarea, { target: { value: "  ออกบูธเซนทรัล  " } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith([{ skuId: 101, qty: 1 }], "ชาเขียว 1", "ออกบูธเซนทรัล");
  });

  it("saves normally without reason when showReason is false", () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <CountView
        boxes={SAMPLE_BOXES}
        onSave={onSave}
        failed={[]}
        onDiscard={vi.fn()}
        showReason={false}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: /เพิ่ม ชาเขียว \(รอบนี้ 0\)/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));

    expect(onSave).toHaveBeenCalledWith([{ skuId: 101, qty: 1 }], "ชาเขียว 1", undefined);
  });
});
