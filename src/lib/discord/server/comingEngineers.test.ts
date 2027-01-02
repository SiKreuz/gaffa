import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import { currentDay } from "#lib/server/clock.js";
import { storeCrewAnswers } from "#lib/server/crewTesting.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/testing.js";

import { discordWith, now } from "./fakeDiscord";
import { announceGig } from "./reminder.service";
import { announceRequest } from "./request.service";
import { announceStatus } from "./statusNotice.service";

const date = currentDay(now).add({ days: 30 }).toString();

const posts = [
  { label: "offer", status: "pending", post: announceRequest },
  { label: "reminder", status: "confirmed", post: announceGig },
  {
    label: "confirmation",
    status: "confirmed",
    post: (db, gigId, context) =>
      announceStatus(
        db,
        { gigId, from: "pending", status: "confirmed", actorName: faker.person.fullName() },
        context,
      ),
  },
] as const satisfies {
  label: string;
  status: GigStatus;
  post: (...args: Parameters<typeof announceRequest>) => Promise<unknown>;
}[];

describe("sound engineers in Discord posts", () => {
  test.for(posts)(
    "leave out who can't make it: $label",
    async ({ status, post }, { db, insertGig, insertCrew }) => {
      const gig = await insertGig({ status, date });
      const [coming, out] = [await insertCrew(), await insertCrew()];
      await addGigEngineer(db, gig.id, coming.id);
      await addGigEngineer(db, gig.id, out.id);
      await storeCrewAnswers(db, gig.id, [{ userId: out.id, answer: "no" }]);
      const { context, posted } = await discordWith(db, { discordNoticeConfirmed: true });

      await post(db, gig.id, context);

      expect(posted).toHaveLength(1);
      expect(posted[0]?.embeds[0]?.fields).toContainEqual({
        name: "Tontechnik",
        value: coming.name,
      });
    },
  );
});
