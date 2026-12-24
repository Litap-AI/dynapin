import { describe, expect, it } from "vitest";
import { randomInterval } from "./scheduler";

describe("random interval scheduler", () => {
  it("returns an integer inside the inclusive configured range", () => {
    for (let index = 0; index < 200; index += 1) {
      const value = randomInterval({ minIntervalMs: 1500, maxIntervalMs: 3500 });
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(1500);
      expect(value).toBeLessThanOrEqual(3500);
    }
  });

  it("rejects invalid intervals", () => {
    expect(() => randomInterval({ minIntervalMs: 100, maxIntervalMs: 500 })).toThrow();
    expect(() => randomInterval({ minIntervalMs: 1000, maxIntervalMs: 500 })).toThrow();
    expect(() => randomInterval({ minIntervalMs: 500.5, maxIntervalMs: 1000 })).toThrow();
    expect(() => randomInterval({ minIntervalMs: 500, maxIntervalMs: 70000 })).toThrow();
  });
});