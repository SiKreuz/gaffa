import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { changeStatus, reopenGig } from "#lib/gig/server/gigStatus.service.js";
import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { updateRequestSettings } from "#lib/settings/server/settings.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { confirmOffer, venueYes } from "./venueYes.service";

const today = "2027-02-10";
const day = toDay(today);
const date = "2027-05-01";

describe("venueYes", () => {
  test("turns a request into an offer with an answer-by date from the settings", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    await updateRequestSettings(db, { answerDays: 14 });
    const { id } = await insertGig({ status: "requested", date });
    const user = await insertUser();

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const gig = await getGig(db, id);

    expect(outcome).toStrictEqual({ result: "changed", withdrawn: [], accepted: [id] });
    expect(gig?.basics.status).toBe("pending");
    expect(gig?.basics.answerBy).toBe("2027-02-24");
    expect(gig?.request?.venueAcceptedAt).toBeInstanceOf(Date);
  });

  test("confirms a request directly", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "requested", date });
    const user = await insertUser();

    await venueYes(db, { id, next: "confirm", withdraw: [], userId: user.id, today: day });
    const gig = await getGig(db, id);

    expect(gig?.basics.status).toBe("confirmed");
    expect(gig?.request?.venueAcceptedAt).toBeInstanceOf(Date);
  });

  test("withdraws the listed open options on the same date", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "requested", date });
    const asked = await insertGig({ status: "requested", date });
    const offered = await insertGig({ status: "pending", date, requestedAt: "2027-01-02" });
    const user = await insertUser();
    const withdraw = [asked.id, offered.id];

    const outcome = await venueYes(db, {
      id,
      next: "confirm",
      withdraw,
      userId: user.id,
      today: day,
    });
    const [first, second] = await Promise.all([getGig(db, asked.id), getGig(db, offered.id)]);

    expect(outcome.withdrawn).toStrictEqual(
      expect.arrayContaining([
        { id: asked.id, from: "requested" },
        { id: offered.id, from: "pending" },
      ]),
    );
    expect([first?.basics.status, second?.basics.status]).toStrictEqual(["declined", "declined"]);
    expect([first?.request?.outcome, second?.request?.outcome]).toStrictEqual([
      "withdrawn",
      "withdrawn",
    ]);
    expect(first?.closure?.by).toBe(user.name);
  });

  test("keeps the venue still to tell on a withdrawn offer that never was a request", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "requested", date });
    const offered = await insertGig({ status: "pending", date, requestedAt: null });
    const user = await insertUser();
    const withdraw = [offered.id];

    await venueYes(db, { id, next: "confirm", withdraw, userId: user.id, today: day });
    const gig = await getGig(db, offered.id);

    expect(gig?.request).toStrictEqual(
      expect.objectContaining({ requestedAt: null, outcome: "withdrawn", venueToldAt: null }),
    );
  });

  test("refuses a request whose date has passed", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "requested", date: "2027-02-09" });
    const user = await insertUser();

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const gig = await getGig(db, id);

    expect(outcome).toStrictEqual({ result: "notAllowed", withdrawn: [], accepted: [] });
    expect(gig?.basics.status).toBe("requested");
  });

  test("leaves gigs alone that are not open options on that date", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "requested", date });
    const elsewhen = await insertGig({ status: "requested", date: "2027-05-02" });
    const confirmed = await insertGig({ status: "confirmed", date });
    const user = await insertUser();
    const withdraw = [elsewhen.id, confirmed.id, id, fakeId("gig")];

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      withdraw,
      userId: user.id,
      today: day,
    });
    const gigs = await Promise.all([getGig(db, elsewhen.id), getGig(db, confirmed.id)]);

    expect(outcome.withdrawn).toStrictEqual([]);
    expect(gigs.map((gig) => gig?.basics.status)).toStrictEqual(["requested", "confirmed"]);
  });

  test("refuses a gig that is no longer requested", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "pending", date });
    const other = await insertGig({ status: "requested", date });
    const user = await insertUser();

    const outcome = await venueYes(db, {
      id,
      next: "confirm",
      withdraw: [other.id],
      userId: user.id,
      today: day,
    });
    const untouched = await getGig(db, other.id);

    expect(outcome).toStrictEqual({ result: "notAllowed", withdrawn: [], accepted: [] });
    expect(untouched?.basics.status).toBe("requested");
  });

  test("reports an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();
    const id = fakeId("gig");

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      withdraw: [],
      userId: user.id,
      today: day,
    });

    expect(outcome.result).toBe("notFound");
  });

  test("reopens a declined offer the venue had accepted as an offer", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "requested", date });
    const user = await insertUser();
    await venueYes(db, { id, next: "offer", withdraw: [], userId: user.id, today: day });
    await changeStatus(db, {
      id,
      to: "declined",
      userId: user.id,
      reason: "",
      today: day,
    });

    await reopenGig(db, id, day);
    const gig = await getGig(db, id);

    expect(gig?.basics.status).toBe("pending");
    expect(gig?.request?.venueAcceptedAt).toBeInstanceOf(Date);
  });
});

describe("confirmOffer", () => {
  test("confirms an offer and withdraws the other options on its date", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "pending", date });
    const other = await insertGig({ status: "requested", date });
    const user = await insertUser();

    const outcome = await confirmOffer(db, {
      id,
      withdraw: [other.id],
      userId: user.id,
      reason: "",
      today: day,
    });
    const [gig, withdrawn] = await Promise.all([getGig(db, id), getGig(db, other.id)]);

    expect(outcome).toStrictEqual({
      result: "changed",
      withdrawn: [{ id: other.id, from: "requested" }],
      accepted: [id],
    });
    expect(gig?.basics.status).toBe("confirmed");

    assert(withdrawn);

    expect([withdrawn.basics.status, withdrawn.request?.outcome]).toStrictEqual([
      "declined",
      "withdrawn",
    ]);
  });

  test("withdraws nothing when the offer cannot be confirmed", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date });
    const other = await insertGig({ status: "requested", date });
    const user = await insertUser();
    const confirmation = {
      id,
      withdraw: [other.id],
      userId: user.id,
      reason: "",
      today: day,
    };

    const outcome = await confirmOffer(db, confirmation);
    const untouched = await getGig(db, other.id);

    expect(outcome).toStrictEqual({ result: "notAllowed", withdrawn: [], accepted: [] });
    expect(untouched?.basics.status).toBe("requested");
  });

  test("confirms a request only through the venue's yes", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "requested", date });
    const user = await insertUser();

    const outcome = await confirmOffer(db, {
      id,
      withdraw: [],
      userId: user.id,
      reason: "",
      today: day,
    });
    const gig = await getGig(db, id);

    expect(outcome).toStrictEqual({ result: "notAllowed", withdrawn: [], accepted: [] });
    expect(gig?.basics.status).toBe("requested");
  });
});
