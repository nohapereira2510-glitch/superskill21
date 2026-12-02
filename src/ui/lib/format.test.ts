import { describe, expect, it } from "vitest";
import { formatSignedUnitCount, formatUnitCount, unitWord } from "./format";

describe("unit pluralization (bug 0003)", () => {
  it("is singular only for a magnitude of exactly 1", () => {
    expect(unitWord(1)).toBe("unit");
    expect(unitWord(-1)).toBe("unit");
    expect(unitWord(0)).toBe("units");
    expect(unitWord(0.5)).toBe("units");
    expect(unitWord(1.5)).toBe("units");
    expect(unitWord(2)).toBe("units");
  });
  it("formats counts with the right word", () => {
    expect(formatUnitCount(1)).toBe("1 unit");
    expect(formatUnitCount(999)).toBe("999 units");
    expect(formatUnitCount(1000.5)).toBe("1,000.5 units");
    expect(formatSignedUnitCount(-1)).toBe("−1 unit");
    expect(formatSignedUnitCount(1)).toBe("+1 unit");
    expect(formatSignedUnitCount(0)).toBe("0 units");
    expect(formatSignedUnitCount(1.5)).toBe("+1.5 units");
  });
});
