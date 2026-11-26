export function posted(root: HTMLElement, name: string): unknown {
  const input = root.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
  if (!input) {
    throw new Error(`No hidden field "${name}"`);
  }
  return JSON.parse(input.value);
}

export function submittedActions(root: HTMLElement): (string | null)[] {
  const actions: (string | null)[] = [];
  root.addEventListener("submit", (event) => {
    const form = event.target instanceof HTMLFormElement ? event.target : undefined;
    actions.push(
      event.submitter?.getAttribute("formaction") ?? form?.getAttribute("action") ?? null,
    );
  });
  return actions;
}

export function hiddenValue(root: HTMLElement, name: string): string {
  const input = root.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
  if (!input) {
    throw new Error(`No hidden field "${name}"`);
  }
  return input.value;
}
