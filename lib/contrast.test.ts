import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";

describe("contrastRatio", () => {
  it("gives 21 for black on white", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
  });

  it("gives 1 for a colour on itself", () => {
    expect(contrastRatio("#33D1C1", "#33D1C1")).toBe(1);
  });

  it("is the same in either order", () => {
    expect(contrastRatio("#F25560", "#0B0B10")).toBe(
      contrastRatio("#0B0B10", "#F25560"),
    );
  });

  it("matches a known WCAG value", () => {
    // #767676 on white is the classic 4.54:1 grey.
    expect(contrastRatio("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
  });
});
