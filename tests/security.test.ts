import { describe, it, expect, beforeEach } from "vitest";
import { getImageUrl, isSafeExternalUrl } from "@/lib/utils";
import { getErrorMessage } from "@/lib/errors";
import {
  AUTH_TOKEN_KEY,
  getAccessToken,
  setAccessToken,
  clearAccessToken,
  hasAccessToken,
} from "@/lib/auth";
import { resolveRouteMeta } from "@/constants/routes";

describe("Security & utility helpers", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("getImageUrl", () => {
    it("allows safe http/https/blob and raster base64 data URLs", () => {
      expect(getImageUrl("https://cdn.example.com/a.png")).toBe("https://cdn.example.com/a.png");
      expect(getImageUrl("blob:http://localhost:8082/1234")).toBe("blob:http://localhost:8082/1234");
      expect(getImageUrl("data:image/png;base64,iVBORw0KGgo=")).toBe(
        "data:image/png;base64,iVBORw0KGgo=",
      );
    });

    it("rejects unsafe SVG data URLs and javascript: schemes", () => {
      expect(getImageUrl("data:image/svg+xml;base64,PHN2Zz4=")).toBe("");
      expect(getImageUrl("data:text/html,<script>alert(1)</script>")).toBe("");
      expect(getImageUrl("javascript:alert(1)")).toBe("");
    });

    it("prefixes relative paths with API origin", () => {
      expect(getImageUrl("/uploads/slip.jpg")).toMatch(/\/uploads\/slip\.jpg$/);
    });
  });

  describe("isSafeExternalUrl", () => {
    it("accepts only https URLs", () => {
      expect(isSafeExternalUrl("https://auth.tiktok-shops.com/oauth")).toBe(true);
      expect(isSafeExternalUrl("http://insecure.example.com")).toBe(false);
      expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
      expect(isSafeExternalUrl("")).toBe(false);
    });
  });

  describe("getErrorMessage", () => {
    it("extracts messages from Error, string, and axios-like objects safely", () => {
      expect(getErrorMessage(new Error("boom"))).toBe("boom");
      expect(getErrorMessage("raw message")).toBe("raw message");
      expect(
        getErrorMessage({ response: { data: { error: { message: "API fail" } } } }),
      ).toBe("API fail");
      expect(getErrorMessage({ response: { data: { message: "Bad request" } } })).toBe(
        "Bad request",
      );
      expect(getErrorMessage(null, "fallback text")).toBe("fallback text");
    });
  });

  describe("lib/auth token storage", () => {
    it("reads, writes, and clears access tokens safely", () => {
      expect(hasAccessToken()).toBe(false);
      setAccessToken("jwt-abc");
      expect(hasAccessToken()).toBe(true);
      expect(getAccessToken()).toBe("jwt-abc");
      expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe("jwt-abc");
      clearAccessToken();
      expect(hasAccessToken()).toBe(false);
      expect(getAccessToken()).toBeNull();
    });
  });

  describe("resolveRouteMeta", () => {
    it("resolves nested paths to the most specific route metadata", () => {
      expect(resolveRouteMeta("/finance/expenses")).toEqual({
        label: "ค่าใช้จ่าย (Expenses)",
        section: "การเงินและบัญชี",
      });
      expect(resolveRouteMeta("/orders/123")).toEqual({
        label: "คำสั่งซื้อ (Orders)",
        section: "การขายและลูกค้า",
      });
    });
  });
});
