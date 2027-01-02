import { z } from "zod";

import { addressLine } from "#lib/address/address.js";
import { lodgingTypes } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { accommodationInputSchema } from "#lib/hospitality/hospitality.schema.js";
import type { GigAccommodation, Lodging } from "#lib/hospitality/hospitality.types.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import { gigIdSchema, lodgingIdSchema, userIdSchema } from "#lib/ids.js";
import { can } from "#lib/user/permissions.js";

import { formInput, merged } from "./formInput";
import { done, refused, tool } from "./tool";

const spotInput = z.object({
  id: lodgingIdSchema
    .optional()
    .describe("An existing spot's id from get_gig; leave out for a new one"),
  type: z.enum(lodgingTypes).nullable().optional(),
  name: z.string().optional(),
  address: z.string().optional().describe("Street and number, from a search_address result"),
  postalCode: z.string().optional(),
  city: z.string().optional(),
  lat: z.number().optional().describe("Latitude of the same search_address result"),
  lon: z.number().optional().describe("Longitude of the same search_address result"),
  contact: z.string().optional(),
  link: z.string().optional(),
  beds: z.int().nonnegative().nullable().optional(),
  checkIn: z.string().optional().describe("HH:MM"),
  breakfast: z.boolean().optional(),
  paid: z.boolean().optional(),
  notes: z.string().optional(),
  guestIds: z
    .array(userIdSchema)
    .optional()
    .describe(
      "Who sleeps here: band members or any of the gig's sound engineers; replaces the list",
    ),
});

type SpotInput = z.output<typeof spotInput>;

const blankSpot = {
  id: "",
  type: "",
  name: "",
  address: "",
  contact: "",
  link: "",
  beds: "",
  checkIn: "",
  breakfast: false,
  paid: false,
  notes: "",
  guestIds: [],
  lat: null,
  lon: null,
};

const bedsValue = (beds: number | null) => (beds === null ? "" : String(beds));

function spotRow(spot: Lodging) {
  return { ...spot, type: spot.type ?? "", beds: bedsValue(spot.beds) };
}

function addressChange({ address, postalCode, city, lat, lon }: SpotInput) {
  if (address === undefined && postalCode === undefined && city === undefined) {
    return {};
  }
  const street = address ?? "";
  const line = addressLine({ street, postalCode: postalCode ?? "", city: city ?? "" });
  return { address: line, lat: lat ?? null, lon: lon ?? null };
}

function postedSpot(spot: SpotInput, current: readonly Lodging[]) {
  const existing = current.find((candidate) => candidate.id === spot.id);
  const {
    type,
    beds,
    postalCode: _postalCode,
    city: _city,
    address: _address,
    lat: _lat,
    lon: _lon,
    ...rest
  } = spot;
  return merged(existing ? spotRow(existing) : blankSpot, {
    ...rest,
    type: type === null ? "" : type,
    beds: beds === undefined ? undefined : bedsValue(beds),
    ...addressChange(spot),
  });
}

function unpicked(spot: SpotInput): boolean {
  const addressed = [spot.address, spot.postalCode, spot.city].some(
    (field) => field !== undefined && field !== "",
  );
  return addressed
    ? spot.lat === undefined || spot.lon === undefined
    : spot.lat !== undefined || spot.lon !== undefined;
}

const pickAgain =
  "Pick each spot's address with search_address and pass all of its fields; an older spot without coordinates needs its address picked again.";

const refusals = {
  notFound: "Gig not found.",
  othersMoved:
    "Only logistics places or moves other people; you can only put yourself into a spot or take yourself out.",
  full: "That spot has no free bed.",
} as const;

function formValues(
  current: GigAccommodation,
  notNeeded: boolean | undefined,
  spots: SpotInput[] | undefined,
) {
  return {
    notNeeded: notNeeded ?? current.notNeeded,
    spots: spots
      ? spots.map((spot) => postedSpot(spot, current.spots))
      : current.spots.map((spot) => spotRow(spot)),
  };
}

const setAccommodation = tool({
  name: "set_accommodation",
  description:
    "Changes a gig's accommodation: `notNeeded` (e.g. a home-town gig; this also settles the accommodation task) and/or `spots`, which replaces the list of sleeping spots. A spot with an existing id keeps its fields unless given; addresses only from search_address. Without logistics you may only place yourself.",
  action: "band",
  input: z.object({
    gigId: gigIdSchema,
    notNeeded: z.boolean().optional(),
    spots: z.array(spotInput).max(20).optional(),
  }),
  run: async ({ gigId, notNeeded, spots }, { db, user }) => {
    const gig = await getGig(db, gigId);
    if (!gig) {
      return refused(refusals.notFound);
    }
    if (spots?.some((spot) => unpicked(spot)) === true) {
      return refused(pickAgain);
    }
    const parsed = formInput(
      accommodationInputSchema,
      formValues(gig.accommodation, notNeeded, spots),
    );
    if (!parsed.ok) {
      return parsed.error.includes("spots:") ? refused(`${parsed.error}. ${pickAgain}`) : parsed;
    }
    const onlyGuest = can(user.roles, "logistics") ? undefined : user.id;
    const outcome = await updateAccommodation(db, gigId, parsed.data, onlyGuest);
    return outcome === "saved" ? done({ gigId }) : refused(refusals[outcome]);
  },
});

export const lodgingTools = [setAccommodation];
