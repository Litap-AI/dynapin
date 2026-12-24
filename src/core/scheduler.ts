import { secureRandomInt } from "./random";

export interface SchedulerConfig {
  minIntervalMs: number;
  maxIntervalMs: number;
}

export function randomInterval({
  minIntervalMs,
  maxIntervalMs,
}: SchedulerConfig): number {
  if (
    !Number.isFinite(minIntervalMs) ||
    !Number.isFinite(maxIntervalMs) ||
    !Number.isInteger(minIntervalMs) ||
    !Number.isInteger(maxIntervalMs) ||
    minIntervalMs < 250 ||
    maxIntervalMs < minIntervalMs ||
    maxIntervalMs > 60_000
  ) {
    throw new Error("Intervals must be integers in the range 250..60000 ms");
  }
  return minIntervalMs + secureRandomInt(maxIntervalMs - minIntervalMs + 1);
}