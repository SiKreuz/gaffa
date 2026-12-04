import { faker } from "@faker-js/faker/locale/en";
import { z } from "zod";

import {
  actIdSchema,
  bandDocumentIdSchema,
  carIdSchema,
  checklistItemIdSchema,
  contactIdSchema,
  festivalIdSchema,
  gigIdSchema,
  invoiceIdSchema,
  ledgerEntryIdSchema,
  lodgingIdSchema,
  oauthClientIdSchema,
  oauthGrantIdSchema,
  rehearsalIdSchema,
  rehearsalSeriesIdSchema,
  shareIdSchema,
  songIdSchema,
  tourIdSchema,
  userIdSchema,
  venueIdSchema,
} from "#lib/ids.js";

const schemas = {
  act: actIdSchema,
  bandDocument: bandDocumentIdSchema,
  car: carIdSchema,
  checklistItem: checklistItemIdSchema,
  contact: contactIdSchema,
  festival: festivalIdSchema,
  gig: gigIdSchema,
  invoice: invoiceIdSchema,
  ledgerEntry: ledgerEntryIdSchema,
  lodging: lodgingIdSchema,
  oauthClient: oauthClientIdSchema,
  oauthGrant: oauthGrantIdSchema,
  rehearsal: rehearsalIdSchema,
  rehearsalSeries: rehearsalSeriesIdSchema,
  share: shareIdSchema,
  song: songIdSchema,
  tour: tourIdSchema,
  user: userIdSchema,
  venue: venueIdSchema,
};

type Ids = { [K in keyof typeof schemas]: z.output<(typeof schemas)[K]> };

const idSchemas: { [K in keyof Ids]: z.core.$ZodType<Ids[K]> } = schemas;

export function fakeId<K extends keyof Ids>(entity: K): Ids[K] {
  return z.parse(idSchemas[entity], faker.string.uuid());
}
