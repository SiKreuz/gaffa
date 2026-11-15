import { describe, expect, test } from "vitest";

import {
  buildGigAccommodation,
  buildGigDetail,
  buildGigHospitality,
  buildSupportAct,
  buildVenue,
} from "#lib/testing/fixtures.js";

import type { GigDetail } from "./gig.types";
import { emptySections, gigSectionGroups, showsPlaceholder } from "./sections";
import type { GigSectionId } from "./sections";

describe("gigSectionGroups", () => {
  test("orders the sections in four fixed groups", () => {
    const order = gigSectionGroups.map((group) => [group.id, group.sections]);

    expect(order).toStrictEqual([
      ["flow", ["timetable", "setlist", "lineup"]],
      ["place", ["contacts"]],
      ["supplies", ["tech", "hospitality", "accommodation", "files"]],
      ["money", ["deal", "travel"]],
    ]);
  });
});

describe("emptySections", () => {
  test("lists every optional section of a bare gig", () => {
    const empty = emptySections(buildGigDetail(), { songs: 0, files: 0 });

    expect(empty).toStrictEqual([
      "setlist",
      "lineup",
      "contacts",
      "hospitality",
      "accommodation",
      "files",
    ]);
  });

  test.for<{ filled: GigSectionId; gig: Partial<GigDetail>; songs?: number; files?: number }>([
    { filled: "setlist", gig: {}, songs: 3 },
    { filled: "files", gig: {}, files: 1 },
    { filled: "lineup", gig: { lineup: [buildSupportAct()] } },
    { filled: "contacts", gig: { venue: buildVenue() } },
    {
      filled: "hospitality",
      gig: { hospitality: buildGigHospitality({ catering: true }) },
    },
    {
      filled: "accommodation",
      gig: { accommodation: buildGigAccommodation({ accommodationType: "hotel" }) },
    },
  ])("leaves out a filled $filled section", ({ filled, gig, songs = 0, files = 0 }) => {
    const empty = emptySections(buildGigDetail(gig), { songs, files });

    expect(empty).not.toContain(filled);
    expect(empty).toHaveLength(5);
  });
});

describe("showsPlaceholder", () => {
  test.for<{ empty: GigSectionId[]; editing: boolean; expected: boolean }>([
    { empty: ["hospitality"], editing: false, expected: true },
    { empty: ["hospitality"], editing: true, expected: false },
    { empty: [], editing: false, expected: false },
  ])(
    "returns $expected for empty sections $empty while editing is $editing",
    ({ empty, editing, expected }) => {
      const shown = showsPlaceholder("hospitality", empty, editing);

      expect(shown).toBe(expected);
    },
  );
});
