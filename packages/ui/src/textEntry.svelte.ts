type Edit = { text: string; shownFor: string; unreadable: boolean };

export type TextEntryOptions = {
  value: () => string;
  setValue: (next: string) => void;
  format: (value: string) => string;
  parse: (text: string) => string | null;
  complete: (text: string) => boolean;
};

export class TextEntry {
  #edit: Edit | undefined = $state();
  readonly #options: TextEntryOptions;

  constructor(options: TextEntryOptions) {
    this.#options = options;
  }

  get #current(): Edit | undefined {
    const edit = this.#edit;
    return edit?.shownFor === this.#options.value() ? edit : undefined;
  }

  get text(): string {
    return this.#current?.text ?? this.#options.format(this.#options.value());
  }

  get unreadable(): boolean {
    return this.#current?.unreadable ?? false;
  }

  type(text: string): void {
    const parsed = this.#options.parse(text);
    if (parsed !== null && this.#options.complete(text)) {
      this.#options.setValue(parsed);
    }
    this.#edit = { text, shownFor: this.#options.value(), unreadable: false };
  }

  commit(): boolean {
    const edit = this.#current;
    if (edit === undefined) {
      return false;
    }
    const parsed = this.#options.parse(edit.text);
    if (parsed === null) {
      this.#edit = { ...edit, unreadable: true };
      return false;
    }
    return this.set(parsed);
  }

  set(next: string): boolean {
    this.#edit = undefined;
    const changed = next !== this.#options.value();
    if (changed) {
      this.#options.setValue(next);
    }
    return changed;
  }
}
