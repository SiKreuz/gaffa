import { McpServer } from "@modelcontextprotocol/server";

import { can } from "#lib/user/permissions.js";

import { instructions } from "./instructions";
import type { ToolContext } from "./tool";
import { tools } from "./tools";

export function createGaffaServer(context: ToolContext): McpServer {
  const server = new McpServer({ name: "gaffa", version: "1.0.0" }, { instructions });
  for (const item of tools) {
    if (can(context.user.roles, item.action)) {
      item.register(server, context);
    }
  }
  return server;
}
