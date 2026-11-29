import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { bookingOptions, optionPlace } from "./options";
import type { BookingQuery } from "./options";

const today = "2027-02-10";
const optionDate = "2027-03-14";

const defaults: BookingQuery = { filter: "all", grouping: "date", closed: false };

describe("options of requests to a band", () => {
  test("groups requests to a band under the band, whatever the venue", () => {
    const act = { id: fakeId("act"), name: "Mondfabrik" };
    const open = buildBookingOption({ date: "2027-03-14", to: "act", act, venue: null });
    const placed = buildBookingOption({
      date: "2027-03-21",
      to: "act",
      act,
      venue: { name: "Zollhaus", city: "Passau" },
    });
    const venueOnly = buildBookingOption({
      date: "2027-04-01",
      venue: { name: "Zollhaus", city: "Passau" },
    });

    const groups = bookingOptions([open, placed, venueOnly], today, {
      ...defaults,
      grouping: "venue",
    });

    expect(groups.map(({ key, title, venue }) => ({ key, title, venue }))).toStrictEqual([
      { key: `act:${act.id}`, title: "Mondfabrik", venue: null },
      { key: "venue:Zollhaus:Passau", title: "Zollhaus", venue: venueOnly.venue },
    ]);
    expect(groups[0]?.options).toStrictEqual([open, placed]);
  });

  test("sorts a date's options by the name of who was asked", () => {
    const venue = buildBookingOption({ date: optionDate, venue: { name: "Zollhaus", city: "" } });
    const band = buildBookingOption({
      date: optionDate,
      to: "act",
      act: { id: fakeId("act"), name: "Mondfabrik" },
      venue: { name: "Ätna", city: "" },
    });

    const [group] = bookingOptions([venue, band], today, defaults);

    expect(group?.options).toStrictEqual([band, venue]);
  });

  test.for([
    { venue: { name: "Halle 7", city: "Leipzig" }, place: "Mondfabrik · Leipzig" },
    { venue: null, place: "Mondfabrik" },
  ])("names a request to a band by the band, with the city of $venue", ({ venue, place }) => {
    const act = { id: fakeId("act"), name: "Mondfabrik" };

    expect(optionPlace({ to: "act", act, venue, title: "Support Mondfabrik" })).toBe(place);
  });

  test("keeps a band request apart once its headliner is gone", () => {
    const venue = { name: "Zollhaus", city: "Passau" };
    const orphan = buildBookingOption({ date: optionDate, to: "act", act: null, venue });
    const venueRequest = buildBookingOption({ date: optionDate, venue });

    const groups = bookingOptions([orphan, venueRequest], today, {
      ...defaults,
      grouping: "venue",
    });

    expect(groups.map((group) => group.options)).toHaveLength(2);
  });
});
