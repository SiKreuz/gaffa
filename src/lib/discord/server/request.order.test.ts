import { setTimeout as sleep } from "node:timers/promises";

import { describe, expect, vi } from "vitest";
import { z } from "zod";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { rosterIcon } from "#lib/rsvp/roster.js";
import { test } from "#lib/server/testing.js";

import { discordWith } from "./fakeDiscord";
import type { ReminderContext } from "./reminder.service";
import { announceRequest, refreshRequestMessage } from "./request.service";
import type { WebhookFetch } from "./webhook";

describe("refreshRequestMessage order", () => {
  test("applies quick edits in order, so the last one shows the latest answers", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig({ status: "pending", date: "2027-06-12" });
    const [first, second] = [await insertUser(), await insertUser()];
    const { context } = await discordWith(db);
    await announceRequest(db, gig.id, context);
    const landed: string[] = [];
    const slow = Promise.withResolvers<undefined>();
    const started = Promise.withResolvers<undefined>();
    const editing = (gate: Promise<unknown>): ReminderContext => ({
      ...context,
      client: {
        wait: () => Promise.resolve(),
        fetch: vi.fn<WebhookFetch>(async (_url, init) => {
          started.resolve();
          await gate;
          landed.push(z.string().parse(init.body));
          return Response.json({ id: "1" });
        }),
      },
    });
    await answerGig(db, { gigId: gig.id, userId: first.id, answer: "no" });
    const stale = refreshRequestMessage(db, gig.id, editing(slow.promise));
    await started.promise;
    await answerGig(db, { gigId: gig.id, userId: second.id, answer: "no" });
    const fresh = refreshRequestMessage(db, gig.id, editing(Promise.resolve()));
    await Promise.race([fresh, sleep(100)]);

    slow.resolve();
    await Promise.all([stale, fresh]);

    expect(landed).toHaveLength(2);
    expect(landed.at(-1)).not.toContain(rosterIcon.open);
  });
});
