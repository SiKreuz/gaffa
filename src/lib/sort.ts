const collator = new Intl.Collator("de", { sensitivity: "base" });

export function compareText(a: string, b: string): number {
  return collator.compare(a, b);
}

export function byName(a: { name: string }, b: { name: string }): number {
  return compareText(a.name, b.name);
}

export function byPosition(a: { position: number }, b: { position: number }): number {
  return a.position - b.position;
}
