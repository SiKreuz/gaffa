export function focusLost(): boolean {
  const active = document.activeElement;
  return active === null || active === document.body;
}
