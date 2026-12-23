import { basename, dirname, join, relative, resolve } from "node:path";

import { file, Glob, stdin, stdout, write, YAML } from "bun";

type Fields = Readonly<Record<string, unknown>>;

type Skill = { name: string; globs: string[] };

const announcement = "Base directory for this skill: ";

function fieldsOf(value: unknown): Fields {
  return typeof value === "object" && value !== null ? { ...value } : {};
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function listOf(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

async function findProject(directory: string): Promise<string | undefined> {
  if (await file(join(directory, ".claude/settings.json")).exists()) {
    return directory;
  }
  const parent = dirname(directory);
  return parent === directory ? undefined : findProject(parent);
}

async function readSkill(path: string): Promise<Skill> {
  const [, header = ""] = (await file(path).text()).split(/^---$/mu);
  const { name, paths } = fieldsOf(YAML.parse(header));
  return { name: textOf(name), globs: listOf(paths).map((glob) => textOf(glob)) };
}

async function skillsCovering(project: string, path: string): Promise<string[]> {
  const files = await Array.fromAsync(
    new Glob(".claude/skills/*/SKILL.md").scan({ cwd: project, absolute: true }),
  );
  const skills = await Promise.all(files.map((skill) => readSkill(skill)));
  return skills
    .filter(({ name, globs }) => name !== "" && globs.some((glob) => new Glob(glob).match(path)))
    .map(({ name }) => name);
}

function skillAt(directory: string): string {
  return basename(dirname(directory)) === "skills" ? basename(directory) : "";
}

function announcedSkill(block: Fields): string {
  const names = textOf(block.text)
    .split(/\r?\n/u)
    .filter((line) => line.startsWith(announcement))
    .map((line) => skillAt(line.slice(announcement.length)));
  return names.find((name) => name !== "") ?? "";
}

function requestedSkill({ name, input }: Fields): string {
  const { skill, file_path: path } = fieldsOf(input);
  if (name === "Skill") {
    return textOf(skill).split(":").at(-1) ?? "";
  }
  const isSkillFile = name === "Read" && basename(textOf(path)) === "SKILL.md";
  return isSkillFile ? skillAt(dirname(textOf(path))) : "";
}

function skillsIn(line: string): string[] {
  const { type, message } = fieldsOf(JSON.parse(line));
  const { content } = fieldsOf(message);
  const blocks = typeof content === "string" ? [{ type: "text", text: content }] : listOf(content);
  return blocks.map((block) => {
    const fields = fieldsOf(block);
    if (type === "user" && fields.type === "text") {
      return announcedSkill(fields);
    }
    return type === "assistant" && fields.type === "tool_use" ? requestedSkill(fields) : "";
  });
}

async function readTranscript(call: Fields): Promise<string> {
  const transcript = textOf(call.transcript_path);
  const session = textOf(call.session_id);
  const agent = textOf(call.agent_id);
  const own = file(join(dirname(transcript), session, `subagents/agent-${agent}.jsonl`));
  const isSubagent = session !== "" && agent !== "" && (await own.exists());
  return isSubagent ? own.text() : file(transcript).text();
}

function refusal(path: string, missing: string[]): string {
  const files = missing.map((name) => `.claude/skills/${name}/SKILL.md`).join(", ");
  const permissionDecisionReason = `Load the skills for ${path} first: ${missing.join(", ")}. Use the Skill tool, or Read ${files} if it doesn't know them. Follow what they say, then repeat the edit.`;
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason,
    },
  });
}

async function judge(call: Fields): Promise<string> {
  const input = textOf(fieldsOf(call.tool_input).file_path);
  const target = resolve(input);
  const project = input === "" ? undefined : await findProject(dirname(target));
  const path = relative(project ?? "", target);
  if (project === undefined || path.startsWith(".claude/")) {
    return "";
  }
  const required = await skillsCovering(project, path);
  if (required.length === 0) {
    return "";
  }
  const transcript = await readTranscript(call);
  const loaded = new Set(
    transcript
      .split("\n")
      .filter(Boolean)
      .flatMap((line) => skillsIn(line)),
  );
  const missing = required.filter((name) => !loaded.has(name));
  return missing.length === 0 ? "" : refusal(path, missing);
}

// The hook fails open: when it can't decide, the edit goes through.
try {
  await write(stdout, await judge(fieldsOf(await stdin.json())));
} catch {}
