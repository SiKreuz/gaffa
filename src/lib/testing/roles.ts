import { faker } from "@faker-js/faker";

import type { Role } from "#lib/enums.js";
import { authUserSchema } from "#lib/user/user.types.js";
import type { AuthUser } from "#lib/user/user.types.js";

export const buildAuthUser = (role: Role): AuthUser =>
  authUserSchema.parse({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    role,
    locale: null,
    avatarVersion: null,
  });

export const asRole = (role: Role) => ({
  sveltekit_experimental: { state: { page: { data: { user: buildAuthUser(role) } } } },
});

export const atPath = (path: string, role: Role) => {
  const { page } = asRole(role).sveltekit_experimental.state;
  return {
    layout: "fullscreen",
    sveltekit_experimental: { state: { page: { ...page, url: new URL(path, location.origin) } } },
  };
};
