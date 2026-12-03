import { z } from "zod";

import { rsvpAnswers } from "#lib/enums.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import { can } from "#lib/user/permissions.js";

import { done, refused, tool } from "./tool";

const setAnswer = tool({
  name: "set_answer",
  description:
    "Records whether a band member plays a gig (yes) or not (no). For past gigs a yes means they played; it decides their share when the gig is settled. Member ids come from list_members.",
  action: "band",
  input: z.object({
    gigId: gigIdSchema,
    userId: userIdSchema,
    answer: z.enum(rsvpAnswers),
  }),
  plannedGig: ({ gigId }) => gigId,
  run: async ({ gigId, userId, answer }, { db, user }) => {
    const forOther = userId !== user.id;
    if (forOther && !can(user.roles, "answerForOthers")) {
      return refused("You may only give your own answer.");
    }
    const result = await answerGig(db, {
      gigId,
      userId,
      answer,
      ...(forOther ? { answeredById: user.id } : {}),
    });
    if (result === "closed") {
      return refused("The gig is cancelled or declined; answers are closed.");
    }
    return result === "answered"
      ? done({ gigId, userId, answer })
      : refused("Gig or member not found.");
  },
});

export const rsvpTools = [setAnswer];
