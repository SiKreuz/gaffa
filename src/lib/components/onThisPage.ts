export function activeSection<Id extends string>(
  tops: readonly { id: Id; top: number }[],
  line: number,
  atBottom: boolean,
): Id | null {
  const passed = atBottom ? tops : tops.filter((entry) => entry.top <= line);
  return passed.at(-1)?.id ?? null;
}

export function jumpTo(event: MouseEvent, id: string) {
  const target = document.querySelector(`#${id}`);
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ block: "start" });
  }
}
