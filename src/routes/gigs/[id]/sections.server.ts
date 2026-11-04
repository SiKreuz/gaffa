import { fail } from "@sveltejs/kit";

import { checklistInputSchema, checklistItemInputSchema } from "#lib/checklist/checklist.schema.js";
import { addChecklistItem, updateChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { dealInputSchema } from "#lib/deal/deal.schema.js";
import { updateDeal } from "#lib/deal/server/deal.service.js";
import { failure } from "#lib/forms.js";
import {
  gigBasicsInputSchema,
  lineupInputSchema,
  timetableInputSchema,
} from "#lib/gig/gig.schema.js";
import { updateBasics, updateLineup, updateTimetable } from "#lib/gig/server/gig.service.js";
import {
  accommodationInputSchema,
  hospitalityInputSchema,
} from "#lib/hospitality/hospitality.schema.js";
import {
  updateAccommodation,
  updateHospitality,
} from "#lib/hospitality/server/hospitality.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, sectionAction as section } from "#lib/server/forms.js";
import { updateSetlist } from "#lib/song/server/song.service.js";
import { setlistInputSchema } from "#lib/song/song.schema.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { techInputSchema } from "#lib/tech/tech.schema.js";
import { routeToGig } from "#lib/travel/server/routing.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";
import { travelInputSchema } from "#lib/travel/travel.schema.js";

export const sectionActions = {
  basics: section("basics", gigBasicsInputSchema, (id, data) => updateBasics(getDb(), id, data)),
  timetable: section("timetable", timetableInputSchema, (id, data) =>
    updateTimetable(getDb(), id, data.entries),
  ),
  setlist: section("setlist", setlistInputSchema, (id, data) => updateSetlist(getDb(), id, data)),
  lineup: section("lineup", lineupInputSchema, (id, data) => updateLineup(getDb(), id, data.acts)),
  tech: section("tech", techInputSchema, (id, data) => updateTech(getDb(), id, data)),
  deal: section("deal", dealInputSchema, (id, data) => updateDeal(getDb(), id, data)),
  travel: section("travel", travelInputSchema, (id, data) => updateTravel(getDb(), id, data)),
  route: async ({ params }: { params: { id: string } }) => {
    const result = await routeToGig(getDb(), { ...config, fetch }, params.id);
    if (!result.ok) {
      return fail(400, failure(message(result.message), "travel"));
    }
    return { section: "travel", success: true as const };
  },
  hospitality: section("hospitality", hospitalityInputSchema, (id, data) =>
    updateHospitality(getDb(), id, data),
  ),
  accommodation: section("accommodation", accommodationInputSchema, (id, data) =>
    updateAccommodation(getDb(), id, data),
  ),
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
