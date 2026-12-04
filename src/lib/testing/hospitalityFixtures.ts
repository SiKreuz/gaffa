import { faker } from "@faker-js/faker/locale/en";

import { lodgingTypes } from "#lib/enums.js";
import { lodgingSchema } from "#lib/hospitality/hospitality.types.js";
import type { Lodging } from "#lib/hospitality/hospitality.types.js";

export const buildLodging = (overrides: Partial<Lodging> = {}): Lodging =>
  lodgingSchema.parse({
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(lodgingTypes),
    name: faker.person.fullName(),
    address: `${faker.location.streetAddress()}, ${faker.location.city()}`,
    contact: faker.phone.number(),
    link: "",
    beds: faker.number.int({ min: 1, max: 4 }),
    checkIn: "",
    breakfast: false,
    paid: false,
    notes: "",
    guestIds: [],
    lat: null,
    lon: null,
    ...overrides,
  });
