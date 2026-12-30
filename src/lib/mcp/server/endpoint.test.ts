import { describe, expect } from "vitest";
import { z } from "zod";

import { insertMember, toolContext } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import { answerMcp } from "./endpoint";

const failed = z.object({ error: z.object({ code: z.number() }) });

function post(body: string): Request {
  return new Request("https://gaffa.example/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-06-18",
    },
    body,
  });
}

function call(name: string, args: object) {
  return { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } };
}

describe("the MCP endpoint", () => {
  test("answers a single call", async ({ db }) => {
    const user = await insertMember(db);

    const response = await answerMcp(
      toolContext(db, user),
      post(JSON.stringify(call("whoami", {}))),
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toContain(user.id);
  });

  test.for([
    ["a batch", ""],
    ["a batch after whitespace", " \r\n\t"],
  ] as const)("refuses %s without running its calls", async ([, before], { db }) => {
    const user = await insertMember(db, ["booking"]);
    const batch = [call("create_venue", { name: "Club" }), call("create_venue", { name: "Hall" })];

    const response = await answerMcp(
      toolContext(db, user),
      post(`${before}${JSON.stringify(batch)}`),
    );

    expect(response.status).toBe(400);
    expect(failed.parse(await response.json()).error.code).toBe(-32_600);
    expect(await listVenues(db)).toStrictEqual([]);
  });

  test("answers malformed JSON with a parse error", async ({ db }) => {
    const user = await insertMember(db);

    const response = await answerMcp(toolContext(db, user), post("{"));

    expect(response.status).toBe(400);
    expect(failed.parse(await response.json()).error.code).toBe(-32_700);
  });

  test("answers a body that breaks off with a parse error", async ({ db }) => {
    const user = await insertMember(db);
    const { url, headers } = post("");
    const body = new ReadableStream({
      pull(controller) {
        controller.error(new Error("connection lost"));
      },
    });

    const response = await answerMcp(
      toolContext(db, user),
      new Request(url, { method: "POST", headers, body }),
    );

    expect(response.status).toBe(400);
    expect(failed.parse(await response.json()).error.code).toBe(-32_700);
  });

  test("refuses a body above 1 MB", async ({ db }) => {
    const user = await insertMember(db);
    const body = JSON.stringify(call("whoami", { padding: "x".repeat(1024 * 1024) }));

    const response = await answerMcp(toolContext(db, user), post(body));

    expect(response.status).toBe(413);
  });
});
