/**
 * Secure bounded integer using Web Crypto and rejection sampling.
 * Requires a secure context (HTTPS or localhost) with Web Crypto support.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0 || max > 0x1_0000_0000) {
    throw new Error("max must be an integer in [1, 2^32]");
  }

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Web Crypto is unavailable; secure randomness is required");
  }

  const range = 0x1_0000_0000;
  const limit = Math.floor(range / max) * max;
  const buffer = new Uint32Array(1);

  let value: number;
  do {
    globalThis.crypto.getRandomValues(buffer);
    value = buffer[0]!;
  } while (value >= limit);

  return value % max;
}

export function shuffleDigits(): string[] {
  const digits = Array.from({ length: 10 }, (_, index) => String(index));

  for (let index = digits.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1);
    [digits[index], digits[swapIndex]] = [digits[swapIndex]!, digits[index]!];
  }

  return digits;
}

export function shuffleDifferent(previous: readonly string[]): string[] {
  if (previous.length !== 10 || new Set(previous).size !== 10) {
    return shuffleDigits();
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = shuffleDigits();
    if (candidate.some((digit, index) => digit !== previous[index])) {
      return candidate;
    }
  }

  // Extremely unlikely fallback: rotate the existing valid permutation.
  return [...previous.slice(1), previous[0]!];
}