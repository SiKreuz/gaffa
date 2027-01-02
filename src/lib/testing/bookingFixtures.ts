import { faker } from "@faker-js/faker/locale/en";

import { bookingOptionSchema, requestTaskSchema } from "#lib/booking/booking.types.js";
import type { BookingOption, EngineerOutTask, RequestTask } from "#lib/booking/booking.types.js";
import { fakeId } from "#lib/testing/ids.js";

export const buildBookingOption = (overrides: Partial<BookingOption> = {}): BookingOption =>
  bookingOptionSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    openUntil: null,
    status: "requested",
    venue: { name: faker.company.name(), city: faker.location.city() },
    to: "venue",
    act: null,
    festival: null,
    contact: faker.person.fullName(),
    requestedAt: faker.date.recent({ days: 14 }).toISOString().slice(0, 10),
    followUpOn: null,
    venueAcceptedAt: null,
    answerBy: null,
    outcome: null,
    note: null,
    venueTold: false,
    availability: { yes: 0, answered: 0, total: 4, open: [], out: [] },
    rsvps: [],
    dealType: "fixedFee",
    fee: null,
    net: null,
    tripKm: null,
    engineerOpen: false,
    houseEngineer: false,
    ...overrides,
  });

export const buildBookingTask = (overrides: Partial<RequestTask> = {}): RequestTask => {
  const gigId = overrides.gig?.id ?? fakeId("gig");
  return requestTaskSchema.parse({
    id: `followUp:${gigId}`,
    kind: "followUp",
    venue: faker.company.name(),
    dueDate: faker.date.recent().toISOString().slice(0, 10),
    level: "overdue",
    gig: {
      id: gigId,
      title: faker.music.songName(),
      date: faker.date.future().toISOString().slice(0, 10),
      city: faker.location.city(),
    },
    ...overrides,
  });
};

export const buildEngineerOutTask = (names: string[]): EngineerOutTask => {
  const { gig } = buildBookingTask();
  return {
    id: `engineerOut:${gig.id}`,
    kind: "engineerOut",
    names,
    dueDate: null,
    level: "soon",
    gig,
  };
};
