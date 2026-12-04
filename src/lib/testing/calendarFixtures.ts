import { faker } from "@faker-js/faker/locale/en";

import { gigCalendarEventSchema } from "#lib/gig/gig.types.js";
import type { GigCalendarEvent } from "#lib/gig/gig.types.js";

export const buildGigCalendarEvent = (
  overrides: Partial<GigCalendarEvent> = {},
): GigCalendarEvent =>
  gigCalendarEventSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    tour: null,
    venue: {
      name: faker.company.name(),
      address: faker.location.streetAddress(),
      postalCode: faker.location.zipCode("#####"),
      city: faker.location.city(),
    },
    timetable: [],
    rsvps: [],
    ...overrides,
  });
