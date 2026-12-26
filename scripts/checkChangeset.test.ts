import { describe, expect, test } from "vitest";

import { changesetProblem } from "./checkChangeset";

const changeset = (bump: string, name = "gaffa") => `---\n"${name}": ${bump}\n---\n\nA note.\n`;
const empty = "---\n{}\n---\n\n\n";

describe("changesetProblem", () => {
  test.for([
    ["feat: add encores", [changeset("minor")]],
    ["fix(finance): round shares", [changeset("patch")]],
    ["fix: round shares", ["---\r\ngaffa: patch\r\n---\r\n\r\nA note.\r\n"]],
    ["feat: prepare encores", [empty]],
    ["feat: prepare encores", ["---\n---\n"]],
    ["feat!: rename the data folder", [changeset("major")]],
    ["build!: drop arm images", [changeset("patch"), changeset("major")]],
    ["refactor: split the gig service", []],
    ["refactor: split the gig service", [changeset("patch")]],
    ["chore(deps): update svelte", []],
    ["chore(release): v2.1.0", []],
  ] as const)("accepts %s with %j", ([title, changesets]) => {
    expect(changesetProblem(title, changesets)).toBeUndefined();
  });

  test.for(["feat", "fix", "security", "perf", "feat(finance)"])(
    "asks for a changeset on a %s title",
    (type) => {
      expect(changesetProblem(`${type}: change something`, [])).toMatch(/needs a changeset/u);
    },
  );

  test.for([[[]], [[empty]], [[changeset("minor")]]] as const)(
    "asks for a major changeset on a breaking title with %j",
    ([changesets]) => {
      expect(changesetProblem("feat!: drop a variable", changesets)).toMatch(/needs a major/u);
    },
  );

  test("asks for a breaking title on a major changeset", () => {
    expect(changesetProblem("feat: drop a variable", [changeset("major")])).toMatch(/add ! /u);
  });

  test.for([
    changeset("minor", "@gaffa/ui"),
    changeset("huge"),
    "No frontmatter",
    "---\ngaffa:minor\n---\n\nA note.\n",
    '---\ngaffa": minor\n---\n\nA note.\n',
    "---\ngaffa: minor\ngaffa: patch\n---\n\nA note.\n",
    "---\ngaffa: minor---\n\nA note.\n",
  ])("refuses a changeset the release could not read: %j", (text) => {
    expect(changesetProblem("feat: add encores", [text])).toMatch(/only release "gaffa"/u);
  });

  test("ignores a package name in the note itself", () => {
    const note = `${changeset("patch")}\n"gaffa": major\n`;

    expect(changesetProblem("fix: round shares", [note])).toBeUndefined();
  });
});
