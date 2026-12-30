import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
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

describe("CountView reason input", () => {
  it("allows saving with empty or whitespace reason as empty string without alert", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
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

    fireEvent.click(screen.getAllByRole("button", { name: /เพิ่ม ชาเขียว \(รอบนี้ 0\)/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));

    expect(onStockAlert).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });
    expect(onSave).toHaveBeenCalledWith([{ skuId: 101, qty: 1 }], "ชาเขียว 1", "");
  });

  it("calls onSave with trimmed reason when provided", async () => {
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
    const textarea = screen.getByPlaceholderText(/กรอกข้อมูล/i);
    fireEvent.change(textarea, { target: { value: "  ออกบูธเซนทรัล  " } });
    fireEvent.click(screen.getByRole("button", { name: /บันทึกออก/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });
    expect(onSave).toHaveBeenCalledWith([{ skuId: 101, qty: 1 }], "ชาเขียว 1", "ออกบูธเซนทรัล");
  });

  it("saves normally without reason when showReason is false", async () => {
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

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith([{ skuId: 101, qty: 1 }], "ชาเขียว 1", undefined);
    });
  });
});
