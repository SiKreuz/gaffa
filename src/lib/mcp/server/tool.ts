import type { McpServer } from "@modelcontextprotocol/server";
import type { z } from "zod";

import type { AddressSearchConfig } from "#lib/address/server/addressSearch.service.js";
import { keepingEstimateCurrent } from "#lib/gig/server/frozenEstimate.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import type { AutoRoutes } from "#lib/travel/server/autoRoute.js";
import type { Action } from "#lib/user/permissions.js";
import { can } from "#lib/user/permissions.js";
import type { AuthUser } from "#lib/user/user.types.js";

import type { Outcome } from "./formInput";

export type ToolContext = {
  db: Db;
  user: AuthUser;
  dataDir: string;
  origin: string;
  addressSearch: AddressSearchConfig;
  routes: AutoRoutes;
};

type Definition<S extends z.ZodObject> = {
  name: string;
  description: string;
  action: Action;
  readOnly?: boolean;
  destructive?: boolean;
  input: S;
  plannedGig?: (input: z.output<S>) => GigId;
  run: (input: z.output<S>, context: ToolContext) => Promise<Outcome<unknown>>;
};

export type Tool = {
  name: string;
  action: Action;
  call: (args: unknown, context: ToolContext) => Promise<Outcome<unknown>>;
  register: (server: McpServer, context: ToolContext) => void;
};

export const done = <T>(data: T): Outcome<T> => ({ ok: true, data });

export const refused = (error: string): Outcome<never> => ({ ok: false, error });

function answer(outcome: Outcome<unknown>) {
  return outcome.ok
    ? { content: [{ type: "text" as const, text: JSON.stringify(outcome.data) }] }
    : { content: [{ type: "text" as const, text: outcome.error }], isError: true };
}

function logRefusal(name: string, context: ToolContext, error: string) {
  console.warn("MCP tool call refused", { tool: name, user: context.user.id, error });
}

function keepingPlanCurrent<S extends z.ZodObject>(
  { plannedGig, run }: Definition<S>,
  input: z.output<S>,
  context: ToolContext,
): Promise<Outcome<unknown>> {
  return plannedGig === undefined
    ? run(input, context)
    : keepingEstimateCurrent(context.db, plannedGig(input), () => run(input, context));
}

export function tool<S extends z.ZodObject>(definition: Definition<S>): Tool {
  const { name, description, action, readOnly = false, destructive = false, input } = definition;
  async function call(args: unknown, context: ToolContext): Promise<Outcome<unknown>> {
    if (!can(context.user.roles, action)) {
      return refused("You are not allowed to do this.");
    }
    const parsed = input.safeParse(args);
    const outcome = parsed.success
      ? await keepingPlanCurrent(definition, parsed.data, context)
      : refused(`Invalid arguments: ${parsed.error.message}`);
    if (!outcome.ok) {
      logRefusal(name, context, outcome.error);
    }
    return outcome;
  }
  return {
    name,
    action,
    call,
    register(server, context) {
      const inputSchema: z.ZodObject = input;
      server.registerTool(
        name,
        {
          description,
          inputSchema,
          annotations: {
            readOnlyHint: readOnly,
            destructiveHint: destructive,
            idempotentHint: readOnly || destructive,
          },
        },
        async (args: unknown) => answer(await call(args, context)),
      );
    },
  };
}
