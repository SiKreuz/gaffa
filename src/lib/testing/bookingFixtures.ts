import { faker } from "@faker-js/faker";

import { bookingOptionSchema } from "#lib/booking/booking.types.js";
import type { BookingOption } from "#lib/booking/booking.types.js";

export const buildBookingOption = (overrides: Partial<BookingOption> = {}): BookingOption =>
  bookingOptionSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "requested",
    venue: { name: faker.company.name(), city: faker.location.city() },
    contact: faker.person.fullName(),
    requestedAt: faker.date.recent({ days: 14 }).toISOString().slice(0, 10),
    followUpOn: null,
    answerBy: null,
    outcome: null,
    note: null,
    availability: { yes: 0, answered: 0, total: 4, open: [], out: [] },
    dealType: "fixedFee",
    fee: null,
    net: null,
    tripKm: null,
    ...overrides,
  });
