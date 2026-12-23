import { describe, expect, test } from "vitest";

import { buildGigHospitality } from "#lib/testing/fixtures.js";

import {
  hasContacts,
  hasHospitality,
  inTimetableOrder,
  keyTimes,
  nextUp,
  playtime,
  showStart,
  timesOf,
} from "./daysheet";

const noHospitality = buildGigHospitality();

describe("timesOf", () => {
  test("drops entries without a start time", () => {
    const timetable = [
      { id: "a", start: "18:00" },
      { id: "b", start: "" },
    ];

    expect(timesOf(timetable).map((entry) => entry.id)).toStrictEqual(["a"]);
  });
});

describe("inTimetableOrder", () => {
  test("sorts by start time, counting early hours as after midnight", () => {
    const timetable = [
      { id: "show", start: "21:00" },
      { id: "teardown", start: "00:30" },
      { id: "getin", start: "16:00" },
      { id: "breakfast", start: "06:00" },
    ];

    const sorted = inTimetableOrder(timetable).map((entry) => entry.id);

    expect(sorted).toStrictEqual(["breakfast", "getin", "show", "teardown"]);
  });

  test("puts entries without a start last in their given order", () => {
    const timetable = [
      { id: "soundcheck", start: "" },
      { id: "show", start: "21:00" },
      { id: "doors", start: "" },
      { id: "getin", start: "16:00" },
    ];

    const sorted = inTimetableOrder(timetable).map((entry) => entry.id);

    expect(sorted).toStrictEqual(["getin", "show", "soundcheck", "doors"]);
  });

  test("keeps the given order for equal times", () => {
    const timetable = [
      { id: "support", start: "20:00" },
      { id: "doors", start: "20:00" },
    ];

    const sorted = inTimetableOrder(timetable).map((entry) => entry.id);

    expect(sorted).toStrictEqual(["support", "doors"]);
  });
});

describe("showStart", () => {
  test.for([
    {
      name: "the first timed show slot",
      timetable: [
        { kind: "support", start: "20:00" },
        { kind: "show", start: "" },
        { kind: "show", start: "21:00" },
        { kind: "show", start: "22:30" },
      ],
      expected: "21:00",
    },
    {
      name: "nothing without a timed show",
      timetable: [{ kind: "show", start: "" }],
      expected: "",
    },
    { name: "nothing for an empty timetable", timetable: [], expected: "" },
  ] as const)("returns $name", ({ timetable, expected }) => {
    expect(showStart(timetable)).toBe(expected);
  });
});

describe("hasContacts", () => {
  test("is empty without venue and contacts", () => {
    expect(hasContacts({ venue: null, contacts: [] })).toBe(false);
  });

  test("counts a venue alone", () => {
    expect(hasContacts({ venue: {}, contacts: [] })).toBe(true);
  });

  test("counts contacts alone", () => {
    expect(hasContacts({ venue: null, contacts: [{}] })).toBe(true);
  });
});

describe("hasHospitality", () => {
  test("is empty when nothing is set", () => {
    expect(hasHospitality(noHospitality)).toBe(false);
  });

  test.each([{ catering: true }, { buyout: 0 }, { drinks: "frei" }, { hospitalityNotes: "vegan" }])(
    "is filled with %o",
    (field) => {
      expect(hasHospitality({ ...noHospitality, ...field })).toBe(true);
    },
  );
});

describe("playtime", () => {
  test("is the length of the show slot in minutes", () => {
    expect(playtime({ timetable: [{ kind: "show", start: "21:00", end: "22:15" }] })).toBe(75);
  });

  test("runs past midnight", () => {
    expect(playtime({ timetable: [{ kind: "show", start: "23:30", end: "00:30" }] })).toBe(60);
  });

  test("adds up several show slots", () => {
    const timetable = [
      { kind: "show", start: "20:00", end: "20:45" },
      { kind: "show", start: "21:15", end: "22:00" },
    ];

    expect(playtime({ timetable })).toBe(90);
  });

  test("ignores other kinds and shows without an end", () => {
    const timetable = [
      { kind: "soundcheck", start: "17:00", end: "17:30" },
      { kind: "show", start: "21:00", end: "" },
    ];

    expect(playtime({ timetable })).toBeNull();
  });
});

describe("keyTimes", () => {
  test.for([
    {
      name: "keeps get-in and show with a start time in timetable order",
      timetable: [
        { id: "a", kind: "show" as const, start: "21:00" },
        { id: "b", kind: "soundcheck" as const, start: "18:00" },
        { id: "c", kind: "getin" as const, start: "17:00" },
      ],
      expected: ["a", "c"],
    },
    {
      name: "drops key entries without a start time",
      timetable: [
        { id: "a", kind: "getin" as const, start: "" },
        { id: "b", kind: "show" as const, start: "21:00" },
      ],
      expected: ["b"],
    },
  ])("$name", ({ timetable, expected }) => {
    const ids = keyTimes(timetable).map((entry) => entry.id);

    expect(ids).toStrictEqual(expected);
  });
});

describe("nextUp", () => {
  const timetable = [
    { kind: "departure" as const, start: "13:00" },
    { kind: "soundcheck" as const, start: "" },
    { kind: "getin" as const, start: "16:00" },
    { kind: "show" as const, start: "21:00" },
  ];

  test.for([
    { now: "14:40", kind: "getin", minutes: 80 },
    { now: "16:00", kind: "show", minutes: 300 },
    { now: "08:00", kind: "departure", minutes: 300 },
  ])("picks $kind at $now, $minutes minutes ahead", ({ now, kind, minutes }) => {
    const next = nextUp(timetable, now);

    expect(next).toStrictEqual({ entry: timetable.find((row) => row.kind === kind), minutes });
  });

  test("returns undefined after the last entry", () => {
    const next = nextUp(timetable, "22:00");

    expect(next).toBeUndefined();
  });

  describe("past midnight", () => {
    const night = [...timetable, { kind: "teardown" as const, start: "00:30" }];
    const teardown = night.at(-1);

    test("picks an entry after midnight once the evening is over", () => {
      const next = nextUp(night, "23:10");

      expect(next).toStrictEqual({ entry: teardown, minutes: 80 });
    });

    test("picks the first daytime entry early on the gig date", () => {
      const next = nextUp(night, "00:10");

      expect(next).toStrictEqual({ entry: timetable[0], minutes: 770 });
    });
  });
});
