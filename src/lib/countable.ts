const largestInCents = Number.MAX_SAFE_INTEGER / 100;

export function countable(value: number | null): number | null {
  return value !== null && Math.abs(value) <= largestInCents ? value : null;
}
