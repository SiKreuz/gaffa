import { $, file } from "bun";

const VISIBLE_TYPES = new Set(["feat", "fix", "security", "perf"]);
const TITLE = /^(?<type>[a-z]+)(?:\([^)]*\))?(?<breaking>!)?:/u;
const CHANGESET =
  /^---\r?\n(?:(?:\{\}|(?<quote>["']?)gaffa\k<quote>: +(?<bump>major|minor|patch))\r?\n)?---\r?(?:\n|$)/u;

export function changesetProblem(title: string, changesets: readonly string[]): string | undefined {
  const { type = "", breaking } = TITLE.exec(title)?.groups ?? {};
  const major = changesets.some((changeset) => CHANGESET.exec(changeset)?.groups?.bump === "major");
  if (!changesets.every((changeset) => CHANGESET.test(changeset))) {
    return 'A changeset may only release "gaffa", once, as major, minor or patch.';
  }
  if (breaking !== undefined && !major) {
    return "A breaking change needs a major changeset that says what to do when upgrading.";
  }
  if (major && breaking === undefined) {
    return "A major changeset is a breaking change: add ! before the colon of the title.";
  }
  if (VISIBLE_TYPES.has(type) && changesets.length === 0) {
    return `A ${type} pull request needs a changeset: run bunx changeset, or bunx changeset --empty if nobody can notice the change yet.`;
  }
  return undefined;
}

async function changedChangesets(base: string): Promise<string[]> {
  const paths =
    await $`git diff -z --name-only --diff-filter=d ${base} HEAD -- ${".changeset/*.md"}`.text();
  return Promise.all(
    paths
      .split("\0")
      .filter((path) => path !== "" && path !== ".changeset/README.md")
      .map((path) => file(path).text()),
  );
}

if (import.meta.main) {
  const { TITLE: title = "", BASE: base = "origin/main" } = process.env;
  const problem = changesetProblem(title, await changedChangesets(base));
  if (problem !== undefined) {
    console.error(`::error title=Changeset::${problem} See .changeset/README.md.`);
    process.exitCode = 1;
  }
}
