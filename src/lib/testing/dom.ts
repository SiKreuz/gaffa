export function posted(root: HTMLElement, name: string): unknown {
  const input = root.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
  if (!input) {
    throw new Error(`No hidden field "${name}"`);
  }
  return JSON.parse(input.value);
}
