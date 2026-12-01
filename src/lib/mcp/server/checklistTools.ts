import { z } from "zod";

import { checkTarget } from "#lib/checklist/checks.js";
import {
  getChecklist,
  removeChecklistItem,
  toggleChecklistItem,
} from "#lib/checklist/server/gigChecklist.service.js";
import { setGemaReported } from "#lib/deal/server/deal.service.js";
import { hasGig } from "#lib/gig/server/gig.service.js";
import { checklistItemIdSchema, gigIdSchema } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";

import { forGood } from "./deletion";
import { done, refused, tool } from "./tool";

const gigNotFound = "Gig not found.";
const itemNotFound = "Checklist item not found; ids come from get_gig.";

const itemInput = { gigId: gigIdSchema, id: checklistItemIdSchema };

const setGemaReportedTool = tool({
  name: "set_gema_reported",
  description: "Records whether the gig's setlist was reported to GEMA (the GEMA checklist item).",
  action: "edit",
  input: z.object({ gigId: gigIdSchema, reported: z.boolean() }),
  run: async ({ gigId, reported }, { db }) => {
    const found = await transaction(db, async (tx) => {
      if (!(await hasGig(tx, gigId))) {
        return false;
      }
      await setGemaReported(tx, gigId, reported);
      return true;
    });
    return found ? done({ gigId, reported }) : refused(gigNotFound);
  },
});

const toggleChecklistItemTool = tool({
  name: "toggle_checklist_item",
  description:
    "Ticks or unticks an item of a gig's checklist (ids from get_gig). Works for manual items and the linked ones (invoice, paid, rentPaid, gema). A derived item is done by filling its section instead.",
  action: "edit",
  input: z.object({ ...itemInput, done: z.boolean() }),
  run: async ({ gigId, id, done: ticked }, { db, user }) => {
    const item = (await getChecklist(db, gigId)).find((candidate) => candidate.id === id);
    if (item === undefined) {
      return refused(itemNotFound);
    }
    const result = await toggleChecklistItem(db, { id, done: ticked, userId: user.id });
    if (result === "notTickable") {
      const section = item.check === null ? null : checkTarget(item.check);
      return refused(
        section === null
          ? "This item doesn't apply to the gig's deal."
          : `This item is done by filling the gig's ${section} section, not by ticking it; or remove it with delete_checklist_item if it doesn't apply.`,
      );
    }
    return result === "toggled" ? done({ id, done: ticked }) : refused(itemNotFound);
  },
});

const deleteChecklistItemTool = tool({
  name: "delete_checklist_item",
  description: `Removes an item from a gig's checklist, e.g. a task that doesn't apply to this gig. Linked items (invoice, paid, rentPaid, gema) can't be removed. For accommodation that isn't needed, prefer marking it not needed. ${forGood}`,
  action: "edit",
  destructive: true,
  input: z.object(itemInput),
  run: async ({ gigId, id }, { db }) => {
    const item = (await getChecklist(db, gigId)).find((candidate) => candidate.id === id);
    const result = await removeChecklistItem(db, gigId, id);
    if (result === "linked") {
      return refused("A linked item can't be removed; tick it with toggle_checklist_item instead.");
    }
    return result === "removed" && item !== undefined
      ? done({ deleted: { id: item.id, label: item.label } })
      : done({ alreadyGone: id });
  },
});

export const checklistTools = [
  setGemaReportedTool,
  toggleChecklistItemTool,
  deleteChecklistItemTool,
];
