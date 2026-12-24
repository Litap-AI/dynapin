import { describe, expect, it } from "vitest";
import { secureRandomInt, shuffleDifferent, shuffleDigits } from "./random";

describe("secure random helpers", () => {
  it("returns bounded integers", () => {
    for (let index = 0; index < 500; index += 1) {
      const value = secureRandomInt(7);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(7);
    }
  });

  it("rejects invalid ranges", () => {
    expect(() => secureRandomInt(0)).toThrow();
    expect(() => secureRandomInt(-1)).toThrow();
    expect(() => secureRandomInt(1.5)).toThrow();
  });

  it("returns every digit exactly once", () => {
    const digits = shuffleDigits();
    expect(digits).toHaveLength(10);
    expect(new Set(digits)).toEqual(new Set("0123456789".split("")));
  });

  it("avoids an identical consecutive layout", () => {
    const previous = "0123456789".split("");
    const next = shuffleDifferent(previous);
    expect(next).toHaveLength(10);
    expect(next).not.toEqual(previous);
    expect(new Set(next)).toEqual(new Set(previous));
  });
});