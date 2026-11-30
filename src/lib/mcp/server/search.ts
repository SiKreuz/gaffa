const limit = 50;

const folded = (value: string) => value.toLocaleLowerCase("de").normalize("NFKD");

export type Found<T> = { total: number; truncated: boolean; results: T[] };

export function matching<T>(
  items: readonly T[],
  query: string | undefined,
  texts: (item: T) => string[],
): Found<T> {
  const wanted = folded(query?.trim() ?? "");
  const found =
    wanted === ""
      ? items
      : items.filter((item) => texts(item).some((text) => folded(text).includes(wanted)));
  return { total: found.length, truncated: found.length > limit, results: found.slice(0, limit) };
}
