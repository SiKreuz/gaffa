import { faker } from "@faker-js/faker/locale/en";

import { brandingSchema } from "#lib/settings/settings.types.js";
import type { Branding } from "#lib/settings/settings.types.js";

export const buildBranding = (overrides: Partial<Branding> = {}): Branding =>
  brandingSchema.parse({
    bandName: faker.music.artist(),
    brandColor: faker.color.rgb({ casing: "lower" }),
    logoVersion: null,
    iconVersion: null,
    ...overrides,
  });
