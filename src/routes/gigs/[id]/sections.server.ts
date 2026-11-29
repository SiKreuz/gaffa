import { checklistInputSchema, checklistItemInputSchema } from "#lib/checklist/checklist.schema.js";
import { addChecklistItem, updateChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { dealInputSchema } from "#lib/deal/deal.schema.js";
import { updateDeal } from "#lib/deal/server/deal.service.js";
import { settlementActions } from "#lib/finance/server/settlementActions.js";
import { gigBasicsInputSchema, timetableInputSchema } from "#lib/gig/gig.schema.js";
import { updateBasics, updateTimetable } from "#lib/gig/server/gig.service.js";
import { lineupAction } from "#lib/gig/server/lineupAction.js";
import { hospitalityActions } from "#lib/hospitality/server/hospitalityActions.js";
import { getDb } from "#lib/server/context.js";
import { sectionAction as section } from "#lib/server/forms.js";
import { updateSetlist } from "#lib/song/server/song.service.js";
import { setlistInputSchema } from "#lib/song/song.schema.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { techInputSchema } from "#lib/tech/tech.schema.js";
import { withRoutes } from "#lib/travel/server/autoRoute.js";
import { seatActions } from "#lib/travel/server/seatActions.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";
import { travelInputSchema } from "#lib/travel/travel.schema.js";

export const sectionActions = {
  basics: withRoutes(
    section("basics", gigBasicsInputSchema, (id, data) => updateBasics(getDb(), id, data)),
  ),
  timetable: section("timetable", timetableInputSchema, (id, data) =>
    updateTimetable(getDb(), id, data.entries),
  ),
  setlist: section("setlist", setlistInputSchema, (id, data) => updateSetlist(getDb(), id, data)),
  lineup: lineupAction,
  tech: section(
    "tech",
    techInputSchema,
    (id, data) => updateTech(getDb(), id, data),
    "gigOrSoundEngineer",
  ),
  deal: section("deal", dealInputSchema, (id, data) => updateDeal(getDb(), id, data)),
  travel: withRoutes(
    section("travel", travelInputSchema, (id, data) => updateTravel(getDb(), id, data)),
  ),
  ...hospitalityActions,
  ...settlementActions,
  ...seatActions,
  checklist: section(
    "checklist",
    checklistInputSchema,
    (id, data) => updateChecklist(getDb(), id, data),
    "gigOrTask",
  ),
  addChecklistItem: section("checklist", checklistItemInputSchema, (id, data) =>
    addChecklistItem(getDb(), id, data),
  ),
};
