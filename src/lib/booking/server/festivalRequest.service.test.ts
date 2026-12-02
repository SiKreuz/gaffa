import { assert, describe, expect } from "vitest";

import { assignContact } from "#lib/contact/server/contact.service.js";
import { updateFestival } from "#lib/festival/server/festival.service.js";
import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import type { FestivalId, GigId } from "#lib/ids.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { NewRequestInput } from "../booking.schema";
import { createFestivalRequest } from "./festivalRequest.service";

const today = "2027-02-10";

function festivalRequest(festivalId: FestivalId, overrides: Partial<NewRequestInput> = {}) {
  return {
    to: "festival",
    title: "",
    venueId: null,
    actId: null,
    festivalId,
    contactId: null,
    dates: [],
    dealType: "fixedFee",
    fee: null,
    followUpWeeks: 2,
    note: "",
    ...overrides,
  } satisfies NewRequestInput;
}

function onlyId(result: Awaited<ReturnType<typeof createFestivalRequest>>): GigId {
  assert(Array.isArray(result));
  const [id] = result;
  assert(id !== undefined);
  return id;
}

describe("requests to a festival", () => {
  test("creates one festival gig with an open day across the festival", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const festival = await insertFestival(db, {
      name: "Waldrock",
      startDate: "2027-06-11",
      endDate: "2027-06-13",
      venueId: venue.id,
    });
    const user = await insertUser();

    const ids = await createFestivalRequest(db, festivalRequest(festival.id), {
      userId: user.id,
      today,
    });
    const gig = await getGig(db, onlyId(ids));

    expect(gig?.basics).toMatchObject({
      title: "Waldrock 2027",
      date: "2027-06-11",
      openUntil: "2027-06-13",
      type: "festival",
      festivalId: festival.id,
      venueId: venue.id,
      status: "requested",
    });
    expect(gig?.request?.to).toBe("festival");
    expect(gig?.request?.followUpOn).toBe("2027-02-24");
  });

  test("links the asked festival contact as booker", async ({ db, insertContact, insertUser }) => {
    const festival = await insertFestival(db);
    const contact = await insertContact();
    await assignContact(db, {
      owner: { kind: "festival", id: festival.id },
      contactId: contact.id,
    });
    const user = await insertUser();

    const ids = await createFestivalRequest(
      db,
      festivalRequest(festival.id, { contactId: contact.id }),
      {
        userId: user.id,
        today,
      },
    );
    const gig = await getGig(db, onlyId(ids));

    expect(gig?.contacts.find((link) => link.contact.id === contact.id)?.roles).toContain("booker");
  });

  test("refuses a festival that is over", async ({ db, insertUser }) => {
    const festival = await insertFestival(db, { startDate: "2027-02-07", endDate: "2027-02-09" });
    const user = await insertUser();

    const result = await createFestivalRequest(db, festivalRequest(festival.id), {
      userId: user.id,
      today,
    });

    expect(result).toBe("festivalOver");
  });

  test("refuses an unknown festival", async ({ db, insertUser }) => {
    const user = await insertUser();

    const result = await createFestivalRequest(db, festivalRequest(fakeId("festival")), {
      userId: user.id,
      today,
    });

    expect(result).toBe("unknownFestival");
  });

  test("refuses a contact that is not the festival's", async ({
    db,
    insertContact,
    insertUser,
  }) => {
    const festival = await insertFestival(db);
    const contact = await insertContact();
    const user = await insertUser();

    const result = await createFestivalRequest(
      db,
      festivalRequest(festival.id, { contactId: contact.id }),
      { userId: user.id, today },
    );

    expect(result).toBe("foreignContact");
  });
});

describe("an open-date request when its festival moves", () => {
  test("follows the festival's new days", async ({ db, insertUser }) => {
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const user = await insertUser();
    const ids = await createFestivalRequest(db, festivalRequest(festival.id), {
      userId: user.id,
      today,
    });
    const id = onlyId(ids);
    const { id: _id, ...input } = festival;

    await updateFestival(db, festival.id, {
      ...input,
      startDate: "2027-06-18",
      endDate: "2027-06-20",
    });
    const gig = await getGig(db, id);

    expect(gig?.basics).toMatchObject({ date: "2027-06-18", openUntil: "2027-06-20" });
  });

  test("keeps the follow-up within the festival's new days", async ({ db, insertUser }) => {
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const user = await insertUser();
    const request = festivalRequest(festival.id, { followUpWeeks: 4 });
    const id = onlyId(await createFestivalRequest(db, request, { userId: user.id, today }));
    const { id: _id, ...input } = festival;

    await updateFestival(db, festival.id, {
      ...input,
      startDate: "2027-02-20",
      endDate: "2027-02-22",
    });
    const gig = await getGig(db, id);

    expect(gig?.request?.followUpOn).toBe("2027-02-22");
  });

  test("fixes the day when an editor sets the date", async ({ db, insertUser }) => {
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const user = await insertUser();
    const id = onlyId(
      await createFestivalRequest(db, festivalRequest(festival.id), { userId: user.id, today }),
    );
    const gig = await getGig(db, id);
    assert(gig);

    await updateBasics(db, id, { ...gig.basics, date: "2027-06-12", answerBy: undefined });
    const fixed = await getGig(db, id);

    expect(fixed?.basics).toMatchObject({ date: "2027-06-12", openUntil: null });
  });

  test("opens a fixed day again across the festival", async ({ db, insertUser }) => {
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const user = await insertUser();
    const id = onlyId(
      await createFestivalRequest(db, festivalRequest(festival.id), { userId: user.id, today }),
    );
    const gig = await getGig(db, id);
    assert(gig);
    const basics = { ...gig.basics, answerBy: undefined };
    await updateBasics(db, id, { ...basics, date: "2027-06-12" });

    await updateBasics(db, id, { ...basics, date: "2027-06-12", dayOpen: true });
    const opened = await getGig(db, id);

    expect(opened?.basics).toMatchObject({ date: "2027-06-11", openUntil: "2027-06-13" });
  });
});
