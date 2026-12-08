function isOpenPopover(element: Element): boolean {
  try {
    return element.matches(":popover-open");
  } catch {
    return element.classList.contains(":popover-open");
  }
}

export function holdsOpenPopover(root: Element): boolean {
  return [...root.querySelectorAll("[popover]")].some((popover) => isOpenPopover(popover));
}

export class ChangedFields {
  readonly #fields = new Set<Element>();

  note = (event: Event) => {
    const { target } = event;
    if (target instanceof Element && target.getAttribute("role") !== "combobox") {
      this.#fields.add(target);
    }
  };

  forget = (event: Event) => {
    const { target } = event;
    for (const field of this.#fields) {
      if (target instanceof Node && target.contains(field)) {
        this.#fields.delete(field);
      }
    }
  };

  clear() {
    this.#fields.clear();
  }

  within(root: Element): boolean {
    return [...this.#fields].some((field) => root.contains(field));
  }
}
