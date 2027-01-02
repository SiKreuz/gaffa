import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test, userClaims } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";

import { changeUser, deleteUser } from "./leaving.service";
import {
  getUser,
  listCrew,
  listUsers,
  upsertUserFromClaims,
  UserChangeRefusedError,
} from "./user.service";

describe("crew without an account", () => {
  test("creates a crew member who shows up as crew", async ({ db }) => {
    const name = faker.person.fullName();

    const id = await createCrewWithoutAccount(db, name);
    const crew = await listCrew(db);

    expect(crew).toStrictEqual([{ id, name, avatarVersion: null }]);
  });

  test("marks only users without a login as having no account", async ({ db, insertUser }) => {
    const member = await insertUser();
    const engineerId = await createCrewWithoutAccount(db, faker.person.fullName());

    const users = await listUsers(db);

    expect(users.map(({ id, hasAccount }) => ({ id, hasAccount }))).toStrictEqual(
      expect.arrayContaining([
        { id: member.id, hasAccount: true },
        { id: engineerId, hasAccount: false },
      ]),
    );
  });

  test("refuses any role but crew for an entry without an account", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const id = await createCrewWithoutAccount(db, faker.person.fullName());

    const change = changeUser(db, admin.id, { id, crew: false, roles: [] });

    await expect(change).rejects.toThrow(UserChangeRefusedError);
  });

  test("never links a login to an entry without an account, even by name", async ({ db }) => {
    const name = faker.person.fullName();
    const engineerId = await createCrewWithoutAccount(db, name);

    const login = await upsertUserFromClaims(db, userClaims({ name }));
    const entry = await getUser(db, engineerId);

    expect(login.id).not.toBe(engineerId);
    expect(entry?.hasAccount).toBe(false);
  });

  test("refuses the account delete for an entry without an account", async ({ db, insertUser }) => {
    const admin = await insertUser();
    const id = await createCrewWithoutAccount(db, faker.person.fullName());

    const removal = deleteUser(db, admin.id, id);

    await expect(removal).rejects.toThrow(UserChangeRefusedError);
  });
});
