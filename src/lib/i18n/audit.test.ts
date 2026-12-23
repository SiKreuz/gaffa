import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { write } from "bun";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { auditIntlayer } from "./audit";

const words = (key: string, content: string) =>
  `export default { key: "${key}", content: ${content} } satisfies Dictionary;`;

const page = (key: string, markup: string) =>
  `<script>const content = useIntlayer("${key}");</script>\n${markup}`;

describe("auditIntlayer", () => {
  let folder = "";

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "audit-"));
  });

  afterEach(async () => {
    await rm(folder, { force: true, recursive: true });
  });

  async function auditOf(files: Record<string, string>) {
    await Promise.all(Object.entries(files).map(([name, text]) => write(join(folder, name), text)));
    return auditIntlayer(folder);
  }

  test("lists dictionaries nobody reads in order", async () => {
    const audit = await auditOf({
      "venue/Venue.content.ts": words("Venue", `{ name: t({}) }`),
      "act/Act.content.ts": words("Act", `{ name: t({}) }`),
    });

    expect(audit).toStrictEqual({
      unusedFiles: ["act/Act.content.ts", "venue/Venue.content.ts"],
      unusedKeys: [],
    });
  });

  test.for([
    [
      "a nested key",
      `{ dialog: { title: t({}), hint: t({}) } }`,
      "{$content.dialog.title}",
      ["dialog.hint"],
    ],
    [
      "several keys sorted",
      `{ title: t({}), time: t({}), date: t({}) }`,
      "{$content.title}",
      ["date", "time"],
    ],
    ["a whole group", `{ title: t({}), dialog: { hint: t({}) } }`, "{$content.title}", ["dialog"]],
    ["a quoted key", `{ title: t({}), "sold-out": t({}) }`, "{$content.title}", ["sold-out"]],
    ["nothing when all keys are read", `{ title: t({}) }`, "{$content.title}", []],
    ["nothing below a computed read", `{ role: { admin: t({}) } }`, "{$content.role[role]}", []],
    ["nothing marked to keep", `{\n  /** @intlayer-keep */\n  title: t({}),\n}`, "", []],
    [
      "the key after a trailing keep comment",
      `{\n  title: t({}), // @intlayer-keep\n  date: t({}),\n}`,
      "{$content.title}",
      ["date"],
    ],
    [
      "nothing below a computed read of an accented key",
      `{ maß: { cm: t({}) } }`,
      "{$content.maß[unit]}",
      [],
    ],
  ] as const)("reports %s", async ([, content, markup, unused]) => {
    const audit = await auditOf({
      "Gig.content.ts": words("Gig", content),
      "Gig.svelte": page("Gig", markup),
    });

    expect(audit).toStrictEqual({
      unusedFiles: [],
      unusedKeys: unused.map((path) => `Gig.content.ts: ${path}`),
    });
  });

  test.for([
    ["one key", `{ close: shared.content.actions.close }`, "{$content.close}"],
    ["a destructured group", `{ actions }`, "{$content.actions.close}"],
  ] as const)("counts %s another dictionary passes on as read", async ([, content, markup]) => {
    const audit = await auditOf({
      "shared.content.ts": words("shared", `{ actions: { close: t({}) } }`),
      "Dialog.content.ts": `import shared from "#lib/shared.content.js";\nconst { actions } = shared.content;\n${words("Dialog", content)}`,
      "Dialog.svelte": page("Dialog", markup),
    });

    expect(audit).toStrictEqual({ unusedFiles: [], unusedKeys: [] });
  });
});
