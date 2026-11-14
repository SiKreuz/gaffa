export function moveTo<T>(items: readonly T[], from: number, slot: number): T[] {
  const moved = items[from];
  if (moved === undefined || landsInPlace(from, slot)) {
    return [...items];
  }
  const rest = items.filter((_, index) => index !== from);
  return insertAt(rest, slot > from ? slot - 1 : slot, moved);
}

export function insertAt<T>(items: readonly T[], slot: number, item: T): T[] {
  return [...items.slice(0, slot), item, ...items.slice(slot)];
}

export function slotAt(midpoints: readonly number[], pointerY: number): number {
  return midpoints.filter((midpoint) => midpoint < pointerY).length;
}

export function landsInPlace(from: number, slot: number): boolean {
  return slot === from || slot === from + 1;
}

export function moveToIndex<T>(items: readonly T[], from: number, to: number): T[] {
  return moveTo(items, from, to > from ? to + 1 : to);
}

type Box = { left: number; right: number; top: number; bottom: number };

export function within(box: Box, point: { x: number; y: number }, margin = 0): boolean {
  return (
    point.x >= box.left - margin &&
    point.x <= box.right + margin &&
    point.y >= box.top - margin &&
    point.y <= box.bottom + margin
  );
}

const scrollZone = 56;

export function edgeScroll(pointerY: number, height: number): number {
  const fromTop = Math.max(pointerY, 0);
  const fromBottom = Math.max(height - pointerY, 0);
  if (fromTop < scrollZone) {
    return -Math.round((scrollZone - fromTop) / 4);
  }
  if (fromBottom < scrollZone) {
    return Math.round((scrollZone - fromBottom) / 4);
  }
  return 0;
}

const arrowSteps = new Map([
  ["ArrowUp", -1],
  ["ArrowDown", 1],
]);

export function stepTarget(
  key: string,
  { index, origin, length }: { index: number; origin: number; length: number },
): number | null {
  const target = key === "Escape" ? origin : index + (arrowSteps.get(key) ?? Number.NaN);
  return Number.isNaN(target) || target < 0 || target >= length ? null : target;
}
