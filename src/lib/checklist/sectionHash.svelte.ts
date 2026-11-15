import { page } from "$app/state";

import type { CheckSection } from "./checklist.types";
import { checkSectionFromHash } from "./checks";

const firstField = "form :is(input:not([type=hidden]), select, textarea)";

export function revealSection(section: CheckSection): void {
  requestAnimationFrame(() => {
    const target = document.querySelector(`#${section}`);
    target?.scrollIntoView();
    target?.querySelector<HTMLElement>(firstField)?.focus({ preventScroll: true });
  });
}

export function openSectionFromHash(open: (section: CheckSection) => void): void {
  let handled = "";
  $effect(() => {
    const { hash } = page.url;
    if (hash === handled) {
      return;
    }
    handled = hash;
    const section = checkSectionFromHash(hash);
    if (section !== null) {
      open(section);
      revealSection(section);
    }
  });
}
