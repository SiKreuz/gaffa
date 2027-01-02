import { assert, describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import type { UserId } from "#lib/ids.js";
import { answerRehearsal } from "#lib/rehearsal/server/rehearsalRsvp.service.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/routeTesting.js";
import type { Visit } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { changeUser } from "#lib/user/server/leaving.service.js";
import { getCalendarToken, rotateCalendarToken } from "#lib/user/server/user.service.js";

import { GET } from "./+server";

async function tokenOf(db: Db, id: UserId): Promise<string> {
  await rotateCalendarToken(db, id);
  const token = await getCalendarToken(db, id);
  assert(token !== undefined);
  return token;
}

async function feedOf({ response }: Visit<Response>): Promise<string> {
  assert(response);
  return (await response.text()).replaceAll("\r\n ", "");
}

describe("calendar feed", () => {
  test("holds only the mixed gigs for crew, without members or rehearsals once answered", async ({
    db,
    visit,
    insertGig,
    insertRehearsal,
    insertUser,
  }) => {
    const [mixed, other] = [
      await insertGig({ status: "confirmed" }),
      await insertGig({ status: "confirmed" }),
    ];
    const rehearsal = await insertRehearsal();
    const member = await insertUser({ name: "Xaverine" });
    const crew = await insertUser();
    for (const { id } of [member, crew]) {
      await answerRehearsal(db, { rehearsalId: rehearsal.id, userId: id, answer: "yes" });
    }
    await changeUser(db, member.id, { id: crew.id, crew: true, roles: [] });
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));
    for (const gigId of [mixed.id, other.id]) {
      await answerGig(db, { gigId, userId: member.id, answer: "yes" });
    }
    const open = async (id: UserId) => {
      const params = { token: await tokenOf(db, id) };
      return feedOf(await visit({ route: "/calendar/[token].ics", params }, GET));
    };
    const shown = (feed: string) =>
      [mixed.id, other.id, rehearsal.id, "Xaverine"].filter((text) => feed.includes(text));

    const [forMember, forCrew] = [await open(member.id), await open(crew.id)];

    expect(shown(forMember)).toStrictEqual([mixed.id, other.id, rehearsal.id, "Xaverine"]);
    expect(shown(forCrew)).toStrictEqual([mixed.id]);
  });
});
