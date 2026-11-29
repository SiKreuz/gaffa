import { describe, expect, test } from "vitest";

import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { dateHint } from "./dateHint";
import { bookingOptions, sameDateOptions } from "./options";

const today = "2027-02-10";
const festival = {
  id: fakeId("festival"),
  name: "Waldrock 2027",
  startDate: "2027-06-11",
  endDate: "2027-06-13",
};
const openDay = buildBookingOption({
  to: "festival",
  festival,
  date: "2027-06-11",
  openUntil: "2027-06-13",
});

describe("open-date festival requests", () => {
  test("groups them over the festival's days", () => {
    const onSaturday = buildBookingOption({ date: "2027-06-12" });

    const groups = bookingOptions([openDay, onSaturday], today, {
      filter: "all",
      grouping: "date",
    });

    expect(
      groups.map(({ date, until, options }) => ({
        date,
        until,
        ids: options.map((option) => option.id),
      })),
    ).toStrictEqual([
      { date: "2027-06-11", until: "2027-06-13", ids: [openDay.id] },
      { date: "2027-06-12", until: null, ids: [onSaturday.id] },
    ]);
  });

  test("groups them by festival", () => {
    const groups = bookingOptions([openDay], today, { filter: "all", grouping: "venue" });

    expect(groups.map(({ key, title }) => ({ key, title }))).toStrictEqual([
      { key: `festival:${festival.id}`, title: "Waldrock 2027" },
    ]);
  });

  test("counts as another option on a festival day", () => {
    const gig = buildBookingOption({ date: "2027-06-12" });

    const same = sameDateOptions([openDay, gig], gig);
    const hint = dateHint([openDay], gig.date);

    expect(same).toStrictEqual([openDay]);
    expect(hint).toStrictEqual({ options: 1, confirmed: null });
  });

  test("leaves the day after the festival alone", () => {
    const gig = buildBookingOption({ date: "2027-06-14" });

    const same = sameDateOptions([openDay, gig], gig);
    const hint = dateHint([openDay], gig.date);

    expect(same).toStrictEqual([]);
    expect(hint).toBeNull();
  });

  test("sees other options on any of its days", () => {
    const onSunday = buildBookingOption({ date: "2027-06-13" });

    const same = sameDateOptions([openDay, onSunday], openDay);

    expect(same).toStrictEqual([onSunday]);
  });
});

describe("offers of one festival", () => {
  test("count as other options of each other on any day", () => {
    const friday = buildBookingOption({ status: "pending", festival, date: "2027-06-11" });
    const saturday = buildBookingOption({ status: "pending", festival, date: "2027-06-12" });

    const same = sameDateOptions([friday, saturday], { ...saturday, festivalId: festival.id });

    expect(same).toStrictEqual([friday]);
  });
});
