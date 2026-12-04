import { faker } from "@faker-js/faker/locale/en";

import { pickedAddressSchema } from "#lib/address/address.types.js";
import type { PickedAddress } from "#lib/address/address.types.js";

export const buildPickedAddress = (overrides: Partial<PickedAddress> = {}): PickedAddress =>
  pickedAddressSchema.parse({
    name: "",
    street: `${faker.location.street()} ${faker.location.buildingNumber()}`,
    postalCode: faker.location.zipCode("#####"),
    city: faker.location.city(),
    country: "Deutschland",
    lat: faker.location.latitude(),
    lon: faker.location.longitude(),
    ...overrides,
  });
