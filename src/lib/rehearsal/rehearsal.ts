type Dated = { date: string; start: string };

export const byStartTime = (a: Dated, b: Dated): number =>
  a.date.localeCompare(b.date) || a.start.localeCompare(b.start);

export function splitByDate<T extends Dated>(
  rehearsals: readonly T[],
  today: string,
): { upcoming: T[]; past: T[] } {
  const sorted = rehearsals.toSorted(byStartTime);
  return {
    upcoming: sorted.filter((rehearsal) => rehearsal.date >= today),
    past: sorted.filter((rehearsal) => rehearsal.date < today).toReversed(),
  };
}
