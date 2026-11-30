import { z } from "zod";

import { done, refused, tool } from "./tool";
import type { Tool, ToolContext } from "./tool";

export const forGood =
  "This cannot be undone: tell the user exactly what will be deleted and wait for their yes.";

type Deletion<Id> = {
  name: string;
  description: string;
  id: z.core.$ZodType<Id>;
  find: (context: ToolContext, id: Id) => Promise<object | undefined>;
  remove: (context: ToolContext, id: Id) => Promise<string | null>;
};

export function deletion<Id>({
  name,
  description,
  id: idSchema,
  find,
  remove,
}: Deletion<Id>): Tool {
  return tool({
    name,
    description: `${description} ${forGood}`,
    action: "edit",
    destructive: true,
    input: z.object({ id: idSchema }),
    run: async ({ id }, context) => {
      const found = await find(context, id);
      if (found === undefined) {
        return done({ alreadyGone: id });
      }
      const refusal = await remove(context, id);
      return refusal === null ? done({ deleted: found }) : refused(refusal);
    },
  });
}

export const named = (found: { id: string; name: string } | undefined) =>
  found && { id: found.id, name: found.name };
