import { faker } from "@faker-js/faker/locale/en";

import type { UserId } from "#lib/ids.js";
import { insertCrewWithoutAccount } from "#lib/user/server/user.service.js";

import { transaction } from "./db";
import type { Db } from "./db";

export function createCrewWithoutAccount(db: Db, name = faker.person.fullName()): Promise<UserId> {
  return transaction(db, (tx) => insertCrewWithoutAccount(tx, { name }));
}
