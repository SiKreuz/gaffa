import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { fakeId } from "#lib/testing/ids.js";

import { changeUser, deleteUser, removeCrewWithoutAccount } from "./leaving.service";
import { mergeIntoAccount } from "./merge.service";
import { getUser, listUsers, restoreUser } from "./user.service";

describe("merging a crew member without an account", () => {
  test("makes the account crew and removes the entry without an account", async ({
    db,
    insertUser,
  }) => {
    const engineerId = await createCrewWithoutAccount(db, faker.person.fullName());
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const users = await listUsers(db);

    expect(users.map((user) => user.id)).toStrictEqual([account.id]);
    expect((await getUser(db, account.id))?.roles).toStrictEqual(["crew"]);
  });

  test("leaves a member with band roles a member", async ({ db, insertUser }) => {
    const engineerId = await createCrewWithoutAccount(db, faker.person.fullName());
    const editor = await insertUser();
    await changeUser(db, fakeId("user"), { id: editor.id, crew: false, roles: ["booking"] });

    await mergeIntoAccount(db, { engineerId, accountId: editor.id });

    expect((await getUser(db, editor.id))?.roles).toStrictEqual(["viewer", "booking"]);
  });

  test("refuses to merge a user who has a login", async ({ db, insertUser }) => {
    const [member, account] = [await insertUser(), await insertUser()];

    const merged = await mergeIntoAccount(db, { engineerId: member.id, accountId: account.id });

    expect(merged).toBe(false);
    expect((await getUser(db, member.id))?.deleted).toBe(false);
  });

  test("refuses to merge into a removed account", async ({ db, insertUser }) => {
    const engineerId = await createCrewWithoutAccount(db, faker.person.fullName());
    const [admin, account] = [await insertUser(), await insertUser()];
    await deleteUser(db, admin.id, account.id);

    const merged = await mergeIntoAccount(db, { engineerId, accountId: account.id });

    expect(merged).toBe(false);
  });

  test("removes only entries without a login", async ({ db, insertUser }) => {
    const member = await insertUser();

    await removeCrewWithoutAccount(db, member.id);

    expect((await getUser(db, member.id))?.deleted).toBe(false);
  });

  test("never restores a removed entry without an account", async ({ db }) => {
    const id = await createCrewWithoutAccount(db);
    await removeCrewWithoutAccount(db, id);

    const restored = await restoreUser(db, id);

    expect(restored).toBe(false);
  });

  test("refuses to merge into an entry without a login", async ({ db }) => {
    const [engineerId, accountId] = [
      await createCrewWithoutAccount(db, faker.person.fullName()),
      await createCrewWithoutAccount(db, faker.person.fullName()),
    ];

    const merged = await mergeIntoAccount(db, { engineerId, accountId });

    expect(merged).toBe(false);
  });
});
