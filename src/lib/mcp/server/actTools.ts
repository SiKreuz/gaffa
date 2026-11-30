import { z } from "zod";

import { actInputSchema } from "#lib/act/act.schema.js";
import { createAct, getAct, listActs, updateAct } from "#lib/act/server/act.service.js";
import { actIdSchema } from "#lib/ids.js";

import { formInput, merged } from "./formInput";
import { matching } from "./search";
import { done, refused, tool } from "./tool";

const actFields = {
  name: z.string().describe("Band name, unique in Gaffa"),
  city: z.string(),
  link: z.string().describe("Website or social media link"),
  notes: z.string(),
};

const nameTaken = "A band with this name already exists; use find_acts to get its id.";

const findActs = tool({
  name: "find_acts",
  description:
    "Finds other bands (acts: headliners, support acts) by part of their name or city. Look here before creating one.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().optional() }),
  run: async ({ query }, { db }) =>
    done(matching(await listActs(db), query, (act) => [act.name, act.city])),
});

const createActTool = tool({
  name: "create_act",
  description: "Creates another band (an act) that we played with or supported.",
  action: "edit",
  input: z.object(actFields).partial().required({ name: true }),
  run: async (input, { db }) => {
    const parsed = formInput(actInputSchema, input);
    if (!parsed.ok) {
      return parsed;
    }
    const id = await createAct(db, parsed.data);
    return id === undefined ? refused(nameTaken) : done({ id });
  },
});

const updateActTool = tool({
  name: "update_act",
  description: "Changes the given fields of a band; fields left out stay as they are.",
  action: "edit",
  input: z.object(actFields).partial().extend({ id: actIdSchema }),
  run: async ({ id, ...changes }, { db }) => {
    const current = await getAct(db, id);
    if (!current) {
      return refused("Band not found.");
    }
    const parsed = formInput(actInputSchema, merged(current, changes));
    if (!parsed.ok) {
      return parsed;
    }
    const saved = await updateAct(db, id, parsed.data);
    if (saved === "nameTaken") {
      return refused(nameTaken);
    }
    return saved ? done({ id }) : refused("Band not found.");
  },
});

export const actTools = [findActs, createActTool, updateActTool];
