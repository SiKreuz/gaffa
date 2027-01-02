import { describe, expect, vi } from "vitest";

import { changeStatus } from "#lib/gig/server/gigStatus.service.js";
import { currentDay } from "#lib/server/clock.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/testing.js";

import { discordWith, fakeClient, now } from "./fakeDiscord";
import { announceRequest, refreshOpenRequests } from "./request.service";

const today = currentDay(now);

describe("refreshOpenRequests", () => {
  test("edits every posted offer that is still ahead", async ({ db, insertGig, insertCrew }) => {
    const engineer = await insertCrew();
    const { context, edited } = await discordWith(db);
    for (const days of [0, 30]) {
      const date = today.add({ days }).toString();
      const gig = await insertGig({ status: "pending", date });
      await announceRequest(db, gig.id, context);
      await addGigEngineer(db, gig.id, engineer.id);
    }

    await refreshOpenRequests(db, context);

    const named = { name: "Tontechnik", value: engineer.name };

    expect(edited).toHaveLength(2);
    expect(edited.map(({ body }) => body.embeds[0]?.fields)).toStrictEqual([
      expect.arrayContaining([named]),
      expect.arrayContaining([named]),
    ]);
  });

  test("leaves past, decided and unposted offers alone", async ({ db, insertGig, insertUser }) => {
    const { context } = await discordWith(db);
    const date = today.toString();
    const past = await insertGig({ status: "pending", date });
    await announceRequest(db, past.id, context);
    const ahead = today.add({ days: 30 });
    const decided = await insertGig({ status: "pending", date: ahead.toString() });
    await announceRequest(db, decided.id, context);
    const confirm = { id: decided.id, userId: (await insertUser()).id, reason: "", today };
    await changeStatus(db, { ...confirm, to: "confirmed" });
    await insertGig({ status: "pending", date: ahead.toString() });
    const later = fakeClient();

    await refreshOpenRequests(db, { ...later.context, now: now.add({ hours: 24 }) });

    expect(later.fetch).not.toHaveBeenCalled();
  });

  test("edits the next offer when one edit fails", async ({ db, insertGig }) => {
    vi.spyOn(console, "error").mockReturnValue();
    const { context } = await discordWith(db);
    for (const days of [1, 2]) {
      const gig = await insertGig({ status: "pending", date: today.add({ days }).toString() });
      await announceRequest(db, gig.id, context);
    }
    const later = fakeClient();
    later.fetch.mockRejectedValueOnce(new Error("Discord down"));

    await refreshOpenRequests(db, later.context);

    expect(later.edited).toHaveLength(1);
  });
});
