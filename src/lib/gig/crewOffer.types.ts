import { z } from "zod";

import { rsvpAnswers } from "#lib/enums.js";
import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";

import { crewGigSummarySchema } from "./crewGig.types";
import type { CrewGigSummary } from "./crewGig.types";

export type CrewOfGig = { gigId: GigId; userId: UserId };

export type CrewView = "full" | "offer";

const crewAnswerSchema = z.enum(rsvpAnswers).nullable();

export const crewOfferSchema = crewGigSummarySchema
  .pick({
    id: true,
    title: true,
    date: true,
    venue: true,
    departure: true,
    getIn: true,
    showTime: true,
  })
  .extend({ answer: crewAnswerSchema });

export type CrewOffer = z.output<typeof crewOfferSchema>;

export const unneededGigSchema = crewOfferSchema.pick({
  id: true,
  title: true,
  date: true,
  venue: true,
});

export type UnneededGig = z.output<typeof unneededGigSchema>;

export const crewReplySchema = z.object({
  id: userIdSchema,
  name: z.string(),
  answer: crewAnswerSchema,
});

export type CrewReply = z.output<typeof crewReplySchema>;

export type CrewGigLists = {
  gigs: CrewGigSummary[];
  offers: CrewOffer[];
  unneeded: UnneededGig[];
};
