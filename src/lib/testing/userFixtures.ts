import { faker } from "@faker-js/faker/locale/en";

import { userSchema } from "#lib/user/user.types.js";
import type { User } from "#lib/user/user.types.js";

export const buildUser = (overrides: Partial<User> = {}): User =>
  userSchema.parse({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    roles: ["viewer"],
    locale: null,
    avatarVersion: null,
    deleted: false,
    hasAccount: true,
    lastLoginAt: faker.date.recent(),
    ...overrides,
  });
