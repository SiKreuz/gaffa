import { describe, expect, vi } from "vitest";

import { discordWith, fakeClient } from "#lib/discord/server/fakeDiscord.js";
import { announceRequest } from "#lib/discord/server/request.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay, now } from "#lib/server/clock.js";
import { storeCrewAnswers } from "#lib/server/crewTesting.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { deleteUser } from "#lib/user/server/leaving.service.js";

import { actions as gigActions } from "./gigs/[id]/+page.server";
import { actions as userActions } from "./users/+page.server";

const date = currentDay().add({ days: 30 }).toString();

type Body = { embeds: { fields: { name: string; value: string }[] }[] } | undefined;

const fieldIn = (body: Body, field: string) =>
  body?.embeds[0]?.fields.find(({ name }) => name === field)?.value;

const engineersIn = (body: Body) => fieldIn(body, "Tontechnik");

async function postOffer(db: Db, gigId: GigId) {
  const { context, posted } = await discordWith(db);
  await announceRequest(db, gigId, { ...context, now: now() });
  const discord = fakeClient();
  vi.spyOn(globalThis, "fetch").mockImplementation(discord.fetch as unknown as typeof fetch);
  const edited = async () => {
    await vi.waitFor(() => {
      expect(discord.edited).toHaveLength(1);
    });
    return discord.edited[0]?.body;
  };
  return { posted: posted[0], edited };
}

async function postedOffer(db: Db, gigId: GigId, engineerId: UserId) {
  await addGigEngineer(db, gigId, engineerId);
  const { posted, edited } = await postOffer(db, gigId);
  return { named: engineersIn(posted), editedEngineers: async () => engineersIn(await edited()) };
}

describe("a posted offer", () => {
  test("follows a change of the sound engineers on the gig page", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig({ status: "pending", date });
    const [booking, engineer] = [await insertMember("booking"), await insertCrew()];
    const { named, editedEngineers } = await postedOffer(db, id, engineer.id);

    const { status } = await visit(
      {
        route: "/gigs/[id]",
        params: { id },
        as: booking.id,
        search: "?/tech",
        form: { techNotes: "", backline: "[]" },
      },
      (event) => gigActions.tech?.(event),
    );

    expect(status).toBe(200);
    expect(named).toBe(engineer.name);
    expect(await editedEngineers()).toBeUndefined();
  });

  test("names the account a sound engineer was merged into", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig({ status: "pending", date });
    const [admin, account] = [await insertMember("admin"), await insertCrew()];
    const engineerId = await createCrewWithoutAccount(db);
    const { editedEngineers } = await postedOffer(db, id, engineerId);
    const form = { engineerId, accountId: account.id };

    await visit({ route: "/users", params: {}, as: admin.id, search: "?/merge", form }, (event) =>
      userActions.merge?.(event),
    );

    expect(await editedEngineers()).toBe(account.name);
  });

  test("drops a sound engineer whose account is removed", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig({ status: "pending", date });
    const [admin, engineer] = [await insertMember("admin"), await insertCrew()];
    const { editedEngineers } = await postedOffer(db, id, engineer.id);

    await visit(
      { route: "/users", params: {}, as: admin.id, search: "?/delete", form: { id: engineer.id } },
      (event) => userActions.delete?.(event),
    );

    expect(await editedEngineers()).toBeUndefined();
  });

  test("drops a removed sound engineer without an account", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const { id } = await insertGig({ status: "pending", date });
    const admin = await insertMember("admin");
    const engineerId = await createCrewWithoutAccount(db);
    const { editedEngineers } = await postedOffer(db, id, engineerId);

    await visit(
      {
        route: "/users",
        params: {},
        as: admin.id,
        search: "?/removeWithoutAccount",
        form: { id: engineerId },
      },
      (event) => userActions.removeWithoutAccount?.(event),
    );

    expect(await editedEngineers()).toBeUndefined();
  });

  test("stops asking a member who becomes crew", async ({ db, visit, insertGig, insertMember }) => {
    const { id } = await insertGig({ status: "pending", date });
    const [admin, leaving] = [await insertMember("admin"), await insertMember()];
    const { posted, edited } = await postOffer(db, id);
    const form = { id: leaving.id, crew: "on" };

    await visit({ route: "/users", params: {}, as: admin.id, search: "?/change", form }, (event) =>
      userActions.change?.(event),
    );

    expect(fieldIn(posted, "Dabei?")).toContain(leaving.name);
    expect(fieldIn(await edited(), "Dabei?")).not.toContain(leaving.name);
  });

  test.for([
    { given: "yes", next: "no" },
    { given: "no", next: "yes" },
  ] as const)(
    "follows a picked engineer's change from $given to $next",
    async ({ given, next }, { db, visit, insertGig, insertCrew }) => {
      const { id } = await insertGig({ status: "pending", date });
      const engineer = await insertCrew();
      await storeCrewAnswers(db, id, [{ userId: engineer.id, answer: given }]);
      const { named, editedEngineers } = await postedOffer(db, id, engineer.id);
      const form = { answer: next };

      await visit(
        { route: "/gigs/[id]", params: { id }, as: engineer.id, search: "?/crewAnswer", form },
        (event) => gigActions.crewAnswer?.(event),
      );

      const shown = { yes: engineer.name, no: undefined };

      expect(named).toBe(shown[given]);
      expect(await editedEngineers()).toBe(shown[next]);
    },
  );

  test("asks a restored member again", async ({ db, visit, insertGig, insertMember }) => {
    const { id } = await insertGig({ status: "pending", date });
    const [admin, back] = [await insertMember("admin"), await insertMember()];
    await deleteUser(db, admin.id, back.id);
    const { posted, edited } = await postOffer(db, id);
    const form = { id: back.id };

    await visit({ route: "/users", params: {}, as: admin.id, search: "?/restore", form }, (event) =>
      userActions.restore?.(event),
    );

    expect(fieldIn(posted, "Dabei?")).not.toContain(back.name);
    expect(fieldIn(await edited(), "Dabei?")).toContain(back.name);
  });
});
