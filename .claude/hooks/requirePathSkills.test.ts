import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { spawn, write } from "bun";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

const hook = join(import.meta.dirname, "requirePathSkills.ts");

const skill = (name: string, paths: string) =>
  `---\nname: ${name}\ndescription: A skill.\n${paths}---\n\n# ${name}\n`;

const toolUse = (name: string, input: Record<string, string>) => ({
  type: "assistant",
  message: { content: [{ type: "tool_use", name, input }] },
});

const userText = (text: string) => ({ type: "user", message: { content: text } });

const userBlock = (text: string) => ({
  type: "user",
  message: { content: [{ type: "text", text }] },
});

const announced = "Base directory for this skill: /repo/.claude/skills/typescript";

const lines = (entries: object[]) => entries.map((entry) => JSON.stringify(entry)).join("\n");

async function runHook(input: string) {
  const { exited, stdout } = spawn(["bun", hook], { stdin: new Blob([input]), stdout: "pipe" });
  const [output, exitCode] = await Promise.all([new Response(stdout).text(), exited]);
  return { exitCode, output };
}

describe("requirePathSkills", () => {
  let root = "";

  async function edit(path: string, entries: object[] = [], agent: Record<string, string> = {}) {
    await write(join(root, "session.jsonl"), lines(entries));
    return runHook(
      JSON.stringify({
        session_id: "session",
        transcript_path: join(root, "session.jsonl"),
        tool_input: { file_path: `${root}/${path}` },
        ...agent,
      }),
    );
  }

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "path-skills-"));
    await Promise.all([
      write(join(root, ".claude/settings.json"), "{}"),
      write(
        join(root, ".claude/skills/typescript/SKILL.md"),
        skill("typescript", 'paths:\n  - "src/**/*.ts"\n'),
      ),
      write(
        join(root, ".claude/skills/testing/SKILL.md"),
        skill("testing", 'paths:\n  - "docs/**"\n  - "**/*.test.ts"\n'),
      ),
      write(join(root, ".claude/skills/refactor/SKILL.md"), skill("refactor", "")),
    ]);
  });

  afterEach(async () => {
    await rm(root, { force: true, recursive: true });
  });

  test("denies an edit and names the missing skill", async () => {
    const { output } = await edit("src/lib/gig.ts");

    expect(JSON.parse(output)).toMatchObject({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny" },
    });
    expect(output).toContain(".claude/skills/typescript/SKILL.md");
  });

  test.for([
    ["the Skill tool", toolUse("Skill", { skill: "typescript" })],
    ["the Skill tool with a plugin prefix", toolUse("Skill", { skill: "gaffa:typescript" })],
    ["Read", toolUse("Read", { file_path: "/repo/.claude/skills/typescript/SKILL.md" })],
    ["a slash command", userBlock(`${announced}\n\n# TypeScript`)],
    ["a slash command with CRLF line ends", userBlock(`${announced}\r\n\r\n# TypeScript`)],
    ["a slash command in plain text", userText(`${announced}\n\n# TypeScript`)],
  ] as const)("allows an edit once %s loaded the skill", async ([, entry]) => {
    const { output } = await edit("src/lib/gig.ts", [entry]);

    expect(output).toBe("");
  });

  test("still denies when only another skill was loaded", async () => {
    const { output } = await edit("src/lib/gig.ts", [toolUse("Skill", { skill: "refactor" })]);

    expect(output).toContain("typescript");
  });

  test("allows a file no skill covers", async () => {
    const { output } = await edit("README.md");

    expect(output).toBe("");
  });

  test("allows edits in .claude even when a skill's paths match", async () => {
    const { output } = await edit(".claude/hooks/hook.test.ts");

    expect(output).toBe("");
  });

  test("names only the skills still missing", async () => {
    const { output } = await edit("src/lib/gig.test.ts", [
      toolUse("Skill", { skill: "typescript" }),
    ]);

    expect(output).toContain("first: testing.");
  });

  test("resolves a path that leads through a missing folder", async () => {
    const { output } = await edit("missing/../src/lib/gig.ts");

    expect(output).toContain('"deny"');
  });

  test("judges a subagent by its own transcript", async () => {
    await write(join(root, "session/subagents/agent-helper.jsonl"), lines([userText("Go on.")]));

    const { output } = await edit("src/lib/gig.ts", [toolUse("Skill", { skill: "typescript" })], {
      agent_id: "helper",
    });

    expect(output).toContain('"deny"');
  });

  test("falls back to the session when a subagent has no transcript", async () => {
    const { output } = await edit("src/lib/gig.ts", [toolUse("Skill", { skill: "typescript" })], {
      agent_id: "helper",
    });

    expect(output).toBe("");
  });

  test("allows the edit when the input or the transcript can't be read", async () => {
    const broken = await runHook("not json");
    const noTranscript = await runHook(
      JSON.stringify({
        transcript_path: join(root, "missing.jsonl"),
        tool_input: { file_path: join(root, "src/lib/gig.ts") },
      }),
    );

    expect([broken, noTranscript]).toStrictEqual([
      { exitCode: 0, output: "" },
      { exitCode: 0, output: "" },
    ]);
  });
});
