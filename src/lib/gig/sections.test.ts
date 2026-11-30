import { describe, expect, test } from "vitest";

import {
  buildBacklineItem,
  buildCar,
  buildGigAccommodation,
  buildGigBasics,
  buildGigDeal,
  buildGigDetail,
  buildGigTech,
  buildGigTravel,
  buildTimetableEntry,
  buildGigHospitality,
  buildVenue,
} from "#lib/testing/fixtures.js";
import { buildSupportAct } from "#lib/testing/gigFixtures.js";
import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import type { GigDetail } from "./gig.types";
import {
  activeSection,
  crewGroups,
  editAction,
  emptySections,
  filledSections,
  gigSectionGroups,
  groupOf,
  showsPlaceholder,
} from "./sections";
import type { GigSectionId } from "./sections";

describe("gigSectionGroups", () => {
  test("orders the sections in four fixed groups", () => {
    const order = gigSectionGroups.map((group) => [group.id, group.sections]);

    expect(order).toStrictEqual([
      ["flow", ["timetable", "setlist", "lineup"]],
      ["place", ["contacts"]],
      ["supplies", ["tech", "hospitality", "accommodation", "files"]],
      ["money", ["deal", "travel", "settlement"]],
    ]);
  });
});

describe("emptySections", () => {
  test("lists every optional section of a bare gig", () => {
    const empty = emptySections(buildGigDetail(), { songs: 0, files: 0, entries: 0 });

    expect(empty).toStrictEqual([
      "setlist",
      "lineup",
      "contacts",
      "hospitality",
      "accommodation",
      "files",
    ]);
  });

  test("leaves what matters only after the venue's yes empty while a gig is requested", () => {
    const gig = buildGigDetail({
      basics: buildGigBasics({ status: "requested" }),
      timetable: [buildTimetableEntry({ start: "20:00" })],
      lineup: [buildSupportAct()],
      tech: buildGigTech({ riderSent: true }),
      hospitality: buildGigHospitality({ catering: true }),
      accommodation: buildGigAccommodation({ spots: [buildLodging()] }),
      venue: buildVenue(),
    });

    const empty = emptySections(gig, { songs: 3, files: 1, entries: 0 });

    expect(empty).toStrictEqual([
      "timetable",
      "setlist",
      "lineup",
      "tech",
      "hospitality",
      "accommodation",
      "settlement",
    ]);
  });

  test("keeps the lineup of a requested support gig empty, headliner or not", () => {
    const gig = buildGigDetail({
      basics: buildGigBasics({ status: "requested" }),
      headliner: { id: fakeId("act"), name: "Mondfabrik" },
    });

    const empty = emptySections(gig, { songs: 0, files: 0, entries: 0 });

    expect(empty).toContain("lineup");
  });

  test.for<{ filled: GigSectionId; gig: Partial<GigDetail>; songs?: number; files?: number }>([
    { filled: "setlist", gig: {}, songs: 3 },
    { filled: "lineup", gig: { headliner: { id: fakeId("act"), name: "Mondfabrik" } } },
    { filled: "files", gig: {}, files: 1 },
    { filled: "lineup", gig: { lineup: [buildSupportAct()] } },
    { filled: "contacts", gig: { venue: buildVenue() } },
    {
      filled: "hospitality",
      gig: { hospitality: buildGigHospitality({ catering: true }) },
    },
    {
      filled: "accommodation",
      gig: { accommodation: buildGigAccommodation({ spots: [buildLodging()] }) },
    },
  ])("leaves out a filled $filled section", ({ filled, gig, songs = 0, files = 0 }) => {
    const empty = emptySections(buildGigDetail(gig), { songs, files, entries: 0 });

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

describe("filledSections", () => {
  test("lists nothing for a new gig with untimed rows and default backline", () => {
    const gig = buildGigDetail({
      timetable: [buildTimetableEntry({ start: "" })],
      tech: buildGigTech({ backline: [buildBacklineItem()] }),
    });

    const filled = filledSections(gig, { songs: 0, files: 0, entries: 0 });

    expect(filled).toStrictEqual([]);
  });

  test.for<{
    section: GigSectionId;
    gig: Partial<GigDetail>;
    songs?: number;
    files?: number;
    entries?: number;
  }>([
    { section: "timetable", gig: { timetable: [buildTimetableEntry()] } },
    { section: "settlement", gig: {}, entries: 1 },
    { section: "setlist", gig: {}, songs: 2 },
    { section: "lineup", gig: { headliner: { id: fakeId("act"), name: "Mondfabrik" } } },
    { section: "files", gig: {}, files: 1 },
    { section: "tech", gig: { tech: buildGigTech({ houseEngineer: true }) } },
    {
      section: "deal",
      gig: { deal: buildGigDeal({ dealType: "fixedFee", fee: 300 }) },
    },
    { section: "travel", gig: { travel: buildGigTravel({ cars: [buildCar()] }) } },
    { section: "contacts", gig: { venue: buildVenue() } },
  ])("marks $section as filled", ({ section, gig, songs = 0, files = 0, entries = 0 }) => {
    const filled = filledSections(buildGigDetail(gig), { songs, files, entries });

    expect(filled).toStrictEqual([section]);
  });
});

describe("groupOf", () => {
  test.for<{ section: GigSectionId | null; group: string | undefined }>([
    { section: "lineup", group: "flow" },
    { section: "files", group: "supplies" },
    { section: null, group: undefined },
  ])("puts $section in $group", ({ section, group }) => {
    const found = groupOf(section);

    expect(found).toBe(group);
  });
});

describe("activeSection", () => {
  const tops = [
    { id: "timetable" as const, top: -400 },
    { id: "setlist" as const, top: 120 },
    { id: "deal" as const, top: 500 },
    { id: "travel" as const, top: 800 },
  ];

  test.for<{ line: number; atBottom: boolean; expected: GigSectionId | null }>([
    { line: 300, atBottom: false, expected: "setlist" },
    { line: 100, atBottom: false, expected: "timetable" },
    { line: 300, atBottom: true, expected: "travel" },
    { line: -500, atBottom: false, expected: null },
  ])(
    "picks $expected with the line at $line and bottom reached $atBottom",
    ({ line, atBottom, expected }) => {
      const active = activeSection(tops, line, atBottom);

      expect(active).toBe(expected);
    },
  );
});

describe("crewGroups", () => {
  test("shows the crew every group with its filled sections", () => {
    const groups = crewGroups(["setlist", "lineup", "files"]);

    expect(groups).toStrictEqual([
      { id: "flow", sections: ["timetable"] },
      { id: "place", sections: ["contacts"] },
      { id: "supplies", sections: ["tech", "hospitality", "accommodation"] },
      { id: "trip", sections: ["travel", "settlement"] },
    ]);
  });

  test("drops a group whose sections are all empty", () => {
    const groups = crewGroups(["contacts"]);

    expect(groups.map((group) => group.id)).toStrictEqual(["flow", "supplies", "trip"]);
  });
});

describe("editAction", () => {
  test.for([
    ["deal", "?/deal"],
    ["travel", "?/travel"],
    ["settlement", "?/settle"],
  ] as const)("edits %s through %s", ([section, action]) => {
    expect(editAction(section)).toBe(action);
  });
});
