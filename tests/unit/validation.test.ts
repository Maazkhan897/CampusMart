import { describe, it, expect } from "vitest";
import {
  credentials,
  registration,
  productSchema,
  quantity,
  safeNext,
  positiveId,
  money,
} from "../../src/lib/validation";
describe("input validation", () => {
  it("normalizes email", () =>
    expect(
      credentials.parse({ email: "BUYER@EXAMPLE.COM", password: "Campus123!" })
        .email,
    ).toBe("buyer@example.com"));
  it("rejects invalid email", () =>
    expect(
      credentials.safeParse({ email: "bad", password: "Campus123!" }).success,
    ).toBe(false));
  it("rejects short passwords", () =>
    expect(
      credentials.safeParse({ email: "a@b.com", password: "short" }).success,
    ).toBe(false));
  it("rejects admin self-registration", () =>
    expect(
      registration.safeParse({
        email: "a@b.com",
        password: "Campus123!",
        name: "Test",
        role: "admin",
      }).success,
    ).toBe(false));
  it("allows an internal next path", () =>
    expect(safeNext("/products/1")).toBe("/products/1"));
  it("blocks external redirects", () =>
    expect(safeNext("https://example.com")).toBe("/"));
  it("blocks protocol relative redirects", () =>
    expect(safeNext("//example.com")).toBe("/"));
  it("rejects zero quantity", () =>
    expect(quantity.safeParse("0").success).toBe(false));
  it("rejects fractional quantities", () =>
    expect(quantity.safeParse("1.5").success).toBe(false));
  it("accepts valid quantity", () => expect(quantity.parse("2")).toBe(2));
  it("rejects invalid ID", () => expect(positiveId("-1").success).toBe(false));
  it("formats integer minor units", () =>
    expect(money(12345)).toContain("123.45"));
  it("rejects negative stock", () =>
    expect(
      productSchema.safeParse({
        title: "Item",
        description: "Long description",
        category: 1,
        price: 100,
        stock: -1,
        status: "draft",
      }).success,
    ).toBe(false));
});
