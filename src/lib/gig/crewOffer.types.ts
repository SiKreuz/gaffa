import { z } from "zod";

import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";

import { crewGigSummarySchema } from "./crewGig.types";
import type { CrewGigSummary } from "./crewGig.types";

export type CrewOfGig = { gigId: GigId; userId: UserId };

export type CrewView = "full" | "offer";

export const crewOfferSchema = crewGigSummarySchema.pick({
  id: true,
  title: true,
  date: true,
  status: true,
  venue: true,
  departure: true,
  getIn: true,
  showTime: true,
  answer: true,
});

export type CrewOffer = z.output<typeof crewOfferSchema>;

export const crewOfferDetailSchema = crewOfferSchema.extend({
  expectedPay: z.number().nonnegative().nullable(),
});

export type CrewOfferDetail = z.output<typeof crewOfferDetailSchema>;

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
  answer: crewGigSummarySchema.shape.answer,
});

export type CrewReply = z.output<typeof crewReplySchema>;

export type CrewGigLists = {
  gigs: CrewGigSummary[];
  offers: CrewOffer[];
  unneeded: UnneededGig[];
};
