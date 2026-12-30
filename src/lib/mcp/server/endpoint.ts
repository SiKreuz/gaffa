import { createMcpHandler } from "@modelcontextprotocol/server";

import { boundedText } from "#lib/server/boundedText.js";

import { createGaffaServer } from "./server";
import type { ToolContext } from "./tool";

const maxBodyBytes = 1024 * 1024;

function refusal(status: number, code: number, message: string): Response {
  return Response.json({ jsonrpc: "2.0", error: { code, message }, id: null }, { status });
}

function isBatch(json: string): boolean {
  return json.trimStart().startsWith("[");
}

async function readBody(request: Request): Promise<string | undefined> {
  try {
    return await boundedText(request, maxBodyBytes);
  } catch {
    return "";
  }
}

export async function answerMcp(context: ToolContext, request: Request): Promise<Response> {
  const body = await readBody(request);
  if (body === undefined) {
    return refusal(413, -32_000, "The request body is larger than 1 MB.");
  }
  if (isBatch(body)) {
    return refusal(400, -32_600, "Batches are not supported. Send one message per request.");
  }
  const { url, method, headers, signal } = request;
  const handler = createMcpHandler(() => createGaffaServer(context));
  return handler.fetch(new Request(url, { method, headers, signal, body }));
}
