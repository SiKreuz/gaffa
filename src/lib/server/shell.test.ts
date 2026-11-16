import { describe, expect, test, vi } from "vitest";

import { fillShell } from "./shell";

const head = '<html lang="%lang%" style="%brand%"><head>';
const style = "--brand-hue: 262; --brand-chroma-scale: 1";

describe("fillShell", () => {
  test("fills the language and the brand style into the html tag", async () => {
    const html = await fillShell(head, "en", () => Promise.resolve(style));

    expect(html).toBe(`<html lang="en" style="${style}"><head>`);
  });

  test("reads the brand only for the chunk that holds the html tag", async () => {
    const brand = vi.fn<() => Promise<string>>(() => Promise.resolve(style));
    const chunk = "<main>%brand% stays as the user wrote it</main>";

    const html = await fillShell(chunk, "de", brand);

    expect(html).toBe(chunk);
    expect(brand).not.toHaveBeenCalled();
  });

  test("fills the language even when the chunk has no brand placeholder", async () => {
    const html = await fillShell('<html lang="%lang%">', "de", () => Promise.resolve(style));

    expect(html).toBe('<html lang="de">');
  });
});
