import { fail } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { rehearsalIdSchema, rehearsalSeriesIdSchema } from "#lib/ids.js";
import {
  autoYesInputSchema,
  rehearsalInputSchema,
  rehearsalSeriesInputSchema,
} from "#lib/rehearsal/rehearsal.schema.js";
import {
  cancelRehearsal,
  createRehearsal,
  deleteRehearsal,
  listRehearsals,
  reinstateRehearsal,
  updateRehearsal,
} from "#lib/rehearsal/server/rehearsal.service.js";
import { listSeriesFor, setAutoYes } from "#lib/rehearsal/server/rehearsalAutoYes.service.js";
import { answerAllOpen, answerRehearsal } from "#lib/rehearsal/server/rehearsalRsvp.service.js";
import {
  createRehearsalSeries,
  endSeries,
  topUpSeries,
  updateSeriesFrom,
} from "#lib/rehearsal/server/rehearsalSeries.service.js";
import { rsvpInputSchema } from "#lib/rsvp/rsvp.schema.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, signedInUser } from "#lib/server/forms.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  const user = signedInUser(locals);
  const db = getDb();
  const day = currentDay();
  await topUpSeries(db, day);
  const [rehearsals, members, series] = await Promise.all([
    listRehearsals(db),
    listMembers(db),
    listSeriesFor(db, user.id, day),
  ]);
  return { rehearsals, members, series, today: dayText(day), userId: user.id };
};

export const actions: Actions = {
  create: async ({ request }) => {
    const result = parseForm(rehearsalInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createRehearsal(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  createSeries: async ({ request }) => {
    const result = parseForm(rehearsalSeriesInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createRehearsalSeries(getDb(), result.data, currentDay());
    return { section: "new", success: true as const };
  },
  update: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(rehearsalIdSchema, formData);
    const result = parseForm(rehearsalInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await updateRehearsal(getDb(), id, result.data))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  updateSeries: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(rehearsalIdSchema, formData);
    const result = parseForm(rehearsalSeriesInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await updateSeriesFrom(getDb(), id, result.data, currentDay()))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  cancel: async ({ request }) => {
    const id = postedId(rehearsalIdSchema, await request.formData());
    if (!(await cancelRehearsal(getDb(), id))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  reinstate: async ({ request }) => {
    const id = postedId(rehearsalIdSchema, await request.formData());
    if (!(await reinstateRehearsal(getDb(), id))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  rsvp: async (event) => {
    const user = signedInUser(event.locals);
    const formData = await event.request.formData();
    const rehearsalId = postedId(rehearsalIdSchema, formData);
    const result = parseForm(rsvpInputSchema, formData);
    if (!result.success) {
      return fail(400, failure(message("invalidAnswer"), rehearsalId));
    }
    const answer = { rehearsalId, userId: user.id, ...result.data };
    if (!(await answerRehearsal(getDb(), answer))) {
      notFound("rehearsal");
    }
    return { section: rehearsalId, success: true as const };
  },
  rsvpAll: async (event) => {
    const user = signedInUser(event.locals);
    const result = parseForm(rsvpInputSchema, await event.request.formData());
    if (!result.success) {
      return fail(400, failure(message("invalidAnswer"), "rsvpAll"));
    }
    await answerAllOpen(getDb(), { userId: user.id, today: currentDay(), ...result.data });
    return { section: "rsvpAll", success: true as const };
  },
  autoYes: async (event) => {
    const user = signedInUser(event.locals);
    const formData = await event.request.formData();
    const seriesId = postedId(rehearsalSeriesIdSchema, formData);
    const result = parseForm(autoYesInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, "autoYes"));
    }
    const autoYes = { seriesId, userId: user.id, on: result.data.on, today: currentDay() };
    if (!(await setAutoYes(getDb(), autoYes))) {
      notFound("rehearsal");
    }
    return { section: "autoYes", success: true as const };
  },
  delete: async ({ request }) => {
    await deleteRehearsal(getDb(), postedId(rehearsalIdSchema, await request.formData()));
    return { section: "delete", success: true as const };
  },
  endSeries: async ({ request }) => {
    await endSeries(getDb(), postedId(rehearsalIdSchema, await request.formData()));
    return { section: "delete", success: true as const };
  },
};
