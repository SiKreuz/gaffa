import { createMcpHandler } from "@modelcontextprotocol/server";
import { assert, describe, expect } from "vitest";
import { z } from "zod";

import type { BandRole } from "#lib/enums.js";
import type { Db } from "#lib/server/db.js";
import { insertMember, toolContext } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";

import { createGaffaServer } from "./server";
import { tools } from "./tools";

const named = z.object({ name: z.string() });
const listed = z.object({ result: z.object({ tools: z.array(named) }) });
const hinted = named.extend({ annotations: z.object({ destructiveHint: z.boolean() }) });
const annotated = z.object({ result: z.object({ tools: z.array(hinted) }) });
const text = z.object({ text: z.string() });
const called = z.object({ result: z.object({ content: z.array(text) }) });

async function rpc(db: Db, roles: BandRole[], method: string, params: object = {}) {
  const user = await insertMember(db, roles);
  const handler = createMcpHandler(() => createGaffaServer(toolContext(db, user)), {
    responseMode: "json",
  });
  const response = await handler.fetch(
    new Request("https://gaffa.example/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": "2025-06-18",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
  const data = (await response.text())
    .split("\n")
    .find((line) => line.startsWith("data: "))
    ?.slice("data: ".length);
  const body: unknown = JSON.parse(data ?? "null");
  return { user, body };
}

describe("the MCP server", () => {
  test("hides from a viewer the tools that need booking", async ({ db }) => {
    const { body } = await rpc(db, [], "tools/list");

    const names = listed.parse(body).result.tools.map(({ name }) => name);

    expect(names).toContain("find_venues");
    expect(names).not.toContain("create_venue");
  });

  test("shows booking the tools that create and change", async ({ db }) => {
    const { body } = await rpc(db, ["booking"], "tools/list");

    const names = listed.parse(body).result.tools.map(({ name }) => name);

    expect(names).toContain("create_venue");
  });

  test("marks the delete tools as destructive and nothing else", async ({ db }) => {
    const { body } = await rpc(db, ["admin"], "tools/list");

    const destructive = annotated
      .parse(body)
      .result.tools.filter(({ annotations }) => annotations.destructiveHint)
      .map(({ name }) => name);

    expect(destructive).toHaveLength(9);
    expect(destructive.every((name) => name.startsWith("delete_"))).toBe(true);
  });

  test("answers a tool call", async ({ db }) => {
    const { user, body } = await rpc(db, [], "tools/call", { name: "whoami", arguments: {} });

    const [content] = called.parse(body).result.content;

    assert(content);

    expect(JSON.parse(content.text)).toMatchObject({ id: user.id, name: user.name });
  });

  test("names every tool once", () => {
    const names = tools.map(({ name }) => name);

    expect(new Set(names).size).toBe(names.length);
  });
});
