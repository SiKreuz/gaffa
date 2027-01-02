import { getIntlayer } from "intlayer";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/routeTesting.js";
import { buildAccommodationInput, buildLodgingInput } from "#lib/server/testing.js";

import { updateAccommodation } from "./hospitality.service";
import { hospitalityActions } from "./hospitalityActions";

async function spotsOf(db: Db, gigId: GigId) {
  const gig = await getGig(db, gigId);
  assert(gig);
  return gig.accommodation.spots;
}

async function sleepIn(db: Db, gigId: GigId, guestId: UserId) {
  const spots = [
    buildLodgingInput({ beds: 1, guestIds: [guestId], address: "" }),
    buildLodgingInput({ beds: 1, address: "" }),
  ];
  await updateAccommodation(db, gigId, buildAccommodationInput({ spots }));
  const [first, second] = await spotsOf(db, gigId);
  assert(first);
  assert(second);
  return [first, second] as const;
}

describe("accommodation actions", () => {
  test.for([
    ["viewer", [], 400, 0],
    ["logistics", ["logistics"], 200, 1],
  ] as const)(
    "answers a %s who moves someone else to another bed",
    async ([, roles, status, sleepsIn], { db, visit, insertGig, insertMember }) => {
      const { id } = await insertGig();
      const [member, guest] = [await insertMember(...roles), await insertMember()];
      const [first, second] = await sleepIn(db, id, guest.id);
      const moved = [
        { ...first, beds: "1", guestIds: [] },
        { ...second, beds: "1", guestIds: [guest.id] },
      ];

      const visited = await visit(
        {
          route: "/gigs/[id]",
          params: { id },
          search: "?/accommodation",
          as: member.id,
          form: { spots: JSON.stringify(moved) },
        },
        hospitalityActions.accommodation,
      );
      const spots = await spotsOf(db, id);

      expect(visited).toMatchObject({ status, reached: true });
      expect(spots.findIndex(({ guestIds }) => guestIds.includes(guest.id))).toBe(sleepsIn);
    },
  );

  test("names the reason at the spots when a save is refused", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const { id } = await insertGig();
    const [member, guest] = [await insertMember(), await insertMember()];
    const [full, free] = await sleepIn(db, id, guest.id);
    const save = (guests: UserId[][]) =>
      visit(
        {
          route: "/gigs/[id]",
          params: { id },
          search: "?/accommodation",
          as: member.id,
          form: {
            spots: JSON.stringify(
              [full, free].map((spot, index) => ({ ...spot, beds: "1", guestIds: guests[index] })),
            ),
          },
        },
        hospitalityActions.accommodation,
      );
    const { lodgingFull, othersMoved } = getIntlayer("messages", "de").validation;

    const [moved, joined] = [await save([[], []]), await save([[guest.id, member.id], []])];

    expect(moved.result).toMatchObject({ data: { errors: { spots: othersMoved } } });
    expect(joined.result).toMatchObject({ data: { errors: { spots: lodgingFull } } });
  });

  test("refuses to join a full bed with one click", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const { id } = await insertGig();
    const [member, guest] = [await insertMember("logistics"), await insertMember()];
    const [full, free] = await sleepIn(db, id, guest.id);
    const join = (lodgingId: typeof full.id) =>
      visit(
        {
          route: "/gigs/[id]",
          params: { id },
          search: "?/sleepHere",
          as: member.id,
          form: { lodgingId },
        },
        hospitalityActions.sleepHere,
      );

    const [refused, joined] = [await join(full.id), await join(free.id)];
    const spots = await spotsOf(db, id);

    expect([refused.status, joined.status]).toStrictEqual([400, 200]);
    expect(spots.map(({ guestIds }) => guestIds)).toStrictEqual([[guest.id], [member.id]]);
  });
});
