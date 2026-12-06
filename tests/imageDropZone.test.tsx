"use client";

import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ImageDropZone } from "@/components/form/ImageDropZone";

describe("ImageDropZone", () => {
  it("accepts a dropped valid image file", () => {
    const onFile = vi.fn();
    const onError = vi.fn();

    render(<ImageDropZone onFile={onFile} onError={onError} />);

    const zone = screen.getByTestId("image-drop-zone");
    const file = new File(["img"], "product.png", { type: "image/png" });

    fireEvent.drop(zone, {
      dataTransfer: { files: [file] },
    });

    expect(onFile).toHaveBeenCalledTimes(1);
    expect(onFile).toHaveBeenCalledWith(file);
    expect(onError).not.toHaveBeenCalled();
  });

  it("rejects non-image files and oversized files", () => {
    const onFile = vi.fn();
    const onError = vi.fn();

    render(
      <ImageDropZone
        variant="compact"
        maxSizeMb={1}
        onFile={onFile}
        onError={onError}
      />,
    );

    const zone = screen.getByTestId("image-drop-zone");

    const badType = new File(["pdf"], "doc.pdf", { type: "application/pdf" });
    fireEvent.drop(zone, { dataTransfer: { files: [badType] } });
    expect(onError).toHaveBeenCalledWith(
      expect.stringContaining("อนุญาตเฉพาะรูปภาพ"),
    );

    const bigImg = new File([new Uint8Array(2 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });
    fireEvent.drop(zone, { dataTransfer: { files: [bigImg] } });
    expect(onError).toHaveBeenCalledWith(
      expect.stringContaining("ต้องไม่เกิน 1 MB"),
    );
    expect(onFile).not.toHaveBeenCalled();
  });
});
