import { z } from "zod";

import { dealTypes, gigTypes } from "#lib/enums.js";
import { actIdSchema, festivalIdSchema, tourIdSchema, venueIdSchema } from "#lib/ids.js";

export const basicsFields = {
  title: z.string().describe("Gig title; defaults to the venue name"),
  date: z.iso.date().describe("YYYY-MM-DD"),
  type: z
    .enum(gigTypes)
    .describe(
      "club: own show in a club; festival; private: private party; support: we support another band (set headlinerId); headliner: we headline with support acts",
    ),
  venueId: venueIdSchema.nullable().describe("From find_venues or create_venue"),
  tourId: tourIdSchema.nullable().describe("From find_tours or create_tour"),
  headlinerId: actIdSchema.nullable().describe("The band we supported, for type support"),
  festivalId: festivalIdSchema.nullable().describe("The festival, for type festival"),
  notes: z.string(),
};

const euros = z.number().nonnegative().nullable();

export const dealFields = {
  dealType: z
    .enum(dealTypes)
    .describe(
      "fixedFee; doorDeal: share of the door; versus: guarantee or door share, whichever is higher; venueRental: we rent the venue; donation; unpaid",
    ),
  fee: euros.describe("Agreed fee or guarantee in euros"),
  doorPercent: z.number().min(0).max(100).nullable(),
  costs: euros.describe("Costs deducted before the door split"),
  rent: euros.describe("Venue rent we pay"),
  deposit: euros,
  ticketPresale: euros.describe("Presale ticket price"),
  ticketDoor: euros.describe("Door ticket price"),
  expectedAttendance: z.int().nonnegative().nullable(),
  dealNotes: z.string(),
};

export const lineupAct = z.object({
  actId: actIdSchema.describe("From find_acts or create_act"),
  stageTime: z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/u)
    .optional(),
  sharesBackline: z.boolean().optional(),
  fee: euros.optional().describe("Fee we paid this act, in euros"),
});

export type LineupAct = z.output<typeof lineupAct>;

export function lineupFormValue(acts: readonly LineupAct[]) {
  return acts.map(({ actId, stageTime, sharesBackline, fee }) => ({
    actId,
    stageTime: stageTime ?? "",
    sharesBackline: sharesBackline ?? false,
    fee: fee === undefined || fee === null ? "" : String(fee),
  }));
}
