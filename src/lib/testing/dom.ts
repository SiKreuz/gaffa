import { datePattern, formatDate } from "@gaffa/ui/dateInput.js";

import { intlLocale } from "#lib/i18n/locale.js";

export function shownDate(isoDate: string | null): string {
  return formatDate(isoDate ?? "", datePattern(intlLocale("de")));
}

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

export function attach(input: HTMLElement, file: File): void {
  if (!(input instanceof HTMLInputElement)) {
    throw new TypeError("Not an input");
  }
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function hidden(element: Element): boolean {
  return getComputedStyle(element).clipPath !== "none";
}

function clippedWithin(node: Node, cell: Element): boolean {
  if (node instanceof Element && hidden(node)) {
    return true;
  }
  for (let parent = node.parentElement; parent && parent !== cell; parent = parent.parentElement) {
    if (getComputedStyle(parent).overflowX !== "visible" || hidden(parent)) {
      return true;
    }
  }
  return false;
}

function extentOf(node: Node): DOMRect {
  if (node instanceof Element) {
    return node.getBoundingClientRect();
  }
  const range = document.createRange();
  range.selectNodeContents(node);
  return range.getBoundingClientRect();
}

function spills(cell: HTMLElement): boolean {
  const box = cell.getBoundingClientRect();
  const style = getComputedStyle(cell);
  const left = box.left + Number(style.paddingLeft.replace("px", "")) - 0.5;
  const right = box.right - Number(style.paddingRight.replace("px", "")) + 0.5;
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const rect = extentOf(node);
    const empty = rect.width === 0 || (node instanceof Text && !node.data.trim());
    if (!empty && !clippedWithin(node, cell) && (rect.left < left || rect.right > right)) {
      return true;
    }
  }
  return false;
}

export function spillingCells(root: HTMLElement): string[] {
  return [...root.querySelectorAll<HTMLElement>("th, td")]
    .filter((cell) => spills(cell))
    .map((cell) => cell.textContent.trim());
}
