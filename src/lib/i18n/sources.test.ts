import { file, Glob } from "bun";
import { parse } from "svelte/compiler";
import { describe, expect, test } from "vitest";

import { auditIntlayer } from "./audit";

const textAttributes = new Set(["aria-label", "title", "placeholder", "alt"]);
const untranslated = /\b(?:GigOrga|myband|km|https)\b|l\/100/gu;
const hasWords = (text: string) => /\p{L}{2,}/u.test(text.replaceAll(untranslated, ""));

type TemplateNode = { type?: string; data?: string; name?: string; value?: unknown };

const isNode = (value: unknown): value is TemplateNode =>
  typeof value === "object" && value !== null;

function literalTexts(node: unknown): string[] {
  if (Array.isArray(node)) {
    return node.flatMap((child) => literalTexts(child));
  }
  if (!isNode(node)) {
    return [];
  }
  if (node.type === "Text") {
    return hasWords(node.data ?? "") ? [(node.data ?? "").trim()] : [];
  }
  if (node.type === "Attribute") {
    return textAttributes.has(node.name ?? "") ? literalTexts(node.value) : [];
  }
  return Object.entries(node).flatMap(([key, child]) =>
    key === "parent" ? [] : literalTexts(child),
  );
}

describe("sources", () => {
  test("render no hard-coded text", async () => {
    const paths = await Array.fromAsync(new Glob("src/**/*.svelte").scan("."));
    const components = paths.filter((path) => !path.endsWith(".stories.svelte"));

    const found = await Promise.all(
      components.map(async (path) => {
        const { fragment } = parse(await file(path).text(), { modern: true });
        return literalTexts(fragment).map((text) => `${path}: ${text}`);
      }),
    );

    expect(found.flat()).toStrictEqual([]);
  });

  test("leave no dictionary or key unused", async () => {
    const result = await auditIntlayer("src");

    expect(result).toStrictEqual({ unusedFiles: [], unusedKeys: [] });
  });
});
