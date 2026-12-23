import { basename, join } from "node:path";

import { file, Glob } from "bun";
import ts from "typescript";

type Source = { path: string; text: string };

type Entry = { name: string; path: string; isMarked: boolean; nested: Entry[] };

export type IntlayerAudit = { unusedFiles: string[]; unusedKeys: string[] };

const usagePattern =
  /\b(?:use|get)Intlayer\s*\(\s*["'](?<key>[^"']+)["']|\bfrom\s+["'](?<module>[^"']+\.content)(?:\.js)?["']/gu;

const isDictionary = ({ path }: Source) => path.endsWith(".content.ts");

const word = (text: string) => String.raw`\b${RegExp.escape(text)}\b`;

function mentions(sources: Source[], pattern: string): boolean {
  const regex = new RegExp(pattern, "u");
  return sources.some(({ text }) => regex.test(text));
}

function nameOf({ name }: ts.ObjectLiteralElementLike): string {
  if (name === undefined) {
    return "";
  }
  return ts.isStringLiteralLike(name) ? name.text : name.getText();
}

function objectIn(property: ts.ObjectLiteralElementLike): ts.ObjectLiteralExpression | undefined {
  return ts.isPropertyAssignment(property) && ts.isObjectLiteralExpression(property.initializer)
    ? property.initializer
    : undefined;
}

function hasKeepMarker(property: ts.ObjectLiteralElementLike): boolean {
  const { text } = property.getSourceFile();
  const comments = ts.getLeadingCommentRanges(text, property.getFullStart()) ?? [];
  return comments.some(({ pos, end }) => /@intlayer-keep\b/u.test(text.slice(pos, end)));
}

function contentOf(node: ts.Node): ts.ObjectLiteralExpression | undefined {
  const content = ts.isObjectLiteralExpression(node)
    ? node.properties.find((property) => nameOf(property) === "content")
    : undefined;
  return (content && objectIn(content)) ?? ts.forEachChild(node, contentOf);
}

function entriesOf(object: ts.ObjectLiteralExpression, parents: string[] = []): Entry[] {
  return object.properties
    .filter((property) => property.name !== undefined)
    .map((property) => {
      const name = nameOf(property);
      const trail = [...parents, name];
      const value = objectIn(property);
      return {
        name,
        path: trail.join("."),
        isMarked: hasKeepMarker(property),
        nested: value ? entriesOf(value, trail) : [],
      };
    });
}

function unusedEntries(entries: Entry[], consumers: Source[]): string[] {
  const takers = consumers.filter((source) => isDictionary(source));
  return entries.flatMap(({ name, path, isMarked, nested }) => {
    const isComputed = mentions(consumers, String.raw`\b${RegExp.escape(name)}\s*\[`);
    const isPassedOn =
      mentions(consumers, String.raw`\.content\.${RegExp.escape(path)}\b`) ||
      (nested.length > 0 && mentions(takers, word(name)));
    if (isMarked || isComputed || isPassedOn) {
      return [];
    }
    return mentions(consumers, word(name)) ? unusedEntries(nested, consumers) : [path];
  });
}

function readersByUsage(sources: Source[]): Map<string, Set<Source>> {
  const readers = new Map<string, Set<Source>>();
  for (const source of sources) {
    for (const { groups } of source.text.matchAll(usagePattern)) {
      const usage = groups?.key ?? basename(groups?.module ?? "");
      readers.set(usage, (readers.get(usage) ?? new Set()).add(source));
    }
  }
  return readers;
}

export async function auditIntlayer(sourceDir: string): Promise<IntlayerAudit> {
  const paths = await Array.fromAsync(new Glob("**/*.{ts,svelte}").scan(sourceDir));
  const sources = await Promise.all(
    paths
      .toSorted()
      .map(async (path) => ({ path, text: await file(join(sourceDir, path)).text() })),
  );
  const readers = readersByUsage(sources);
  const unusedFiles: string[] = [];
  const unusedKeys: string[] = [];
  for (const dictionary of sources.filter((source) => isDictionary(source))) {
    const { path, text } = dictionary;
    const key = /\bkey:\s*["'](?<key>[^"']+)["']/u.exec(text)?.groups?.key;
    const usages = key === undefined ? [] : [key, basename(path, ".ts")];
    const found = new Set(usages.flatMap((usage) => [...(readers.get(usage) ?? [])]));
    const consumers = [...found].filter((source) => source !== dictionary);
    if (key !== undefined && consumers.length === 0) {
      unusedFiles.push(path);
    } else if (key !== undefined) {
      const content = contentOf(ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true));
      const unused = unusedEntries(content ? entriesOf(content) : [], consumers);
      unusedKeys.push(...unused.map((entry) => `${path}: ${entry}`));
    }
  }
  return { unusedFiles, unusedKeys: unusedKeys.toSorted() };
}
