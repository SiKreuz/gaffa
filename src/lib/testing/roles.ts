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
  sveltekit_experimental: { state: { page: { data: { user: buildAuthUser(...roles) } } } },
});

export const atPath = (path: string, ...roles: Role[]) => {
  const { page } = asRole(...roles).sveltekit_experimental.state;
  return {
    layout: "fullscreen",
    sveltekit_experimental: { state: { page: { ...page, url: new URL(path, location.origin) } } },
  };
};
