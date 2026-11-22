const collator = new Intl.Collator("de", { sensitivity: "base" });

export function compareText(a: string, b: string): number {
  return collator.compare(a, b);
}

export function byName(a: { name: string }, b: { name: string }): number {
  return compareText(a.name, b.name);
}

export function findByName<Named extends { name: string }>(
  items: readonly Named[],
  name: string,
): Named | undefined {
  const wanted = name.trim();
  return items.find((item) => compareText(item.name, wanted) === 0);
}

export function byPosition(a: { position: number }, b: { position: number }): number {
  return a.position - b.position;
}
