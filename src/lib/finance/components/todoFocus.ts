const checkBoxes = (list: Element, check: string | null): HTMLInputElement[] =>
  [...list.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="on"]')].filter(
    (box) =>
      check === null ||
      box.form?.querySelector<HTMLInputElement>('input[name="check"]')?.value === check,
  );

const follows = (leaving: Element, other: Element) =>
  (leaving.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

function nearestCheck(leaving: Element, list: Element | null, check: string | null) {
  const others =
    list === null ? [] : checkBoxes(list, check).filter((box) => !leaving.contains(box));
  return (
    others.find((box) => follows(leaving, box)) ?? others.findLast((box) => !follows(leaving, box))
  );
}

function focusLost(): boolean {
  const active = document.activeElement;
  return active === null || active === document.body;
}

export function keepFocus(
  leaving: Element,
  check: string | null,
  stayIn: Element | null = null,
): () => void {
  const list = leaving.closest<HTMLElement>("[data-todo-list]");
  const next = nearestCheck(leaving, list, check);
  return () => {
    if (!focusLost()) {
      return;
    }
    const again = stayIn?.isConnected === true ? stayIn.querySelector<HTMLElement>("button") : null;
    [again, next, list].find((target) => target?.isConnected === true)?.focus();
  };
}
