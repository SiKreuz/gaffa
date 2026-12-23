import { faker } from "@faker-js/faker/locale/en";

import type { Role } from "#lib/enums.js";
import { authUserSchema } from "#lib/user/user.types.js";
import type { AuthUser } from "#lib/user/user.types.js";

export const buildAuthUser = (...roles: Role[]): AuthUser =>
  authUserSchema.parse({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    roles: roles.includes("crew")
      ? roles
      : ["viewer", ...roles.filter((role) => role !== "viewer")],
    locale: null,
    avatarVersion: null,
  });

export const asRole = (...roles: Role[]) => ({
  page: { data: { user: buildAuthUser(...roles) } },
});

export const atPath = (path: string, ...roles: Role[]) => ({
  layout: "fullscreen",
  page: { ...asRole(...roles).page, url: new URL(path, location.origin) },
});
