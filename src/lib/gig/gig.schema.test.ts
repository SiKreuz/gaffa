import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  answerByInputSchema,
  gigBasicsInputSchema,
  lineupInputSchema,
  linkContactInputSchema,
  statusChangeInputSchema,
  statusFilter,
  timetableInputSchema,
} from "./gig.schema";

const date = faker.date.future().toISOString().slice(0, 10);

describe("gigBasicsInputSchema", () => {
  const basics = { title: faker.music.album(), date, type: "club" };

  test("trims the title and maps an empty venue and tour to null", () => {
    const result = parseForm(
      gigBasicsInputSchema,
      formData({ ...basics, title: ` ${basics.title} `, venueId: "", tourId: "" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        ...basics,
        venueId: null,
        tourId: null,
        headlinerId: null,
        festivalId: null,
        notes: "",
      },
    });
  });

  test("keeps a chosen venue and tour", () => {
    const venueId = fakeId("venue");
    const tourId = fakeId("tour");

    const result = parseForm(gigBasicsInputSchema, formData({ ...basics, venueId, tourId }));

    expect(result).toMatchObject({ success: true, data: { venueId, tourId } });
  });

  test("reports German errors per field", () => {
    const result = parseForm(gigBasicsInputSchema, formData({ title: "", date: "", type: "club" }));

    expect(result).toMatchObject({
      success: false,
      errors: { title: "nameRequired", date: "dateRequired" },
    });
  });

  test.for([
    ["on", true],
    ["", false],
  ] as const)("reads a posted open day %o as %s", ([dayOpen, expected]) => {
    const result = parseForm(gigBasicsInputSchema, formData({ ...basics, dayOpen }));

    expect(result).toMatchObject({ success: true, data: { dayOpen: expected } });
  });

  test("leaves the open day out when the form doesn't post it", () => {
    const result = parseForm(gigBasicsInputSchema, formData(basics));

    expect(result).toMatchObject({ success: true });
    expect(result).not.toHaveProperty("data.dayOpen");
  });

  test("maps an empty answer-by date to null", () => {
    const result = parseForm(gigBasicsInputSchema, formData({ ...basics, answerBy: "" }));

    expect(result).toMatchObject({ success: true, data: { answerBy: null } });
  });

  test.for([
    ["2027-06-12", "2027-05-17"],
    ["2027-06-12", "2027-06-12"],
  ] as const)("accepts for a gig on %s an answer by %s", ([gigDate, answerBy]) => {
    const result = parseForm(
      gigBasicsInputSchema,
      formData({ ...basics, date: gigDate, answerBy }),
    );

    expect(result).toMatchObject({ success: true, data: { answerBy } });
  });

  test("rejects an answer-by date after the gig", () => {
    const result = parseForm(
      gigBasicsInputSchema,
      formData({ ...basics, date: "2027-06-12", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: false, errors: { answerBy: "afterGig" } });
  });

  test("rejects an answer-by date that is no date", () => {
    const result = parseForm(gigBasicsInputSchema, formData({ ...basics, answerBy: "morgen" }));

    expect(result).toMatchObject({ success: false, errors: { answerBy: "dateRequired" } });
  });
});

describe("answerByInputSchema", () => {
  test.for([
    ["2027-05-17", "2027-05-17"],
    [" ", null],
  ] as const)("reads the answer-by date %o as %o", ([answerBy, expected]) => {
    const result = parseForm(answerByInputSchema, formData({ answerBy }));

    expect(result).toStrictEqual({ success: true, data: { answerBy: expected } });
  });

  test("rejects an answer-by date that is no date", () => {
    const result = parseForm(answerByInputSchema, formData({ answerBy: "morgen" }));

    expect(result).toMatchObject({ success: false, errors: { answerBy: "dateRequired" } });
  });
});

describe("linkContactInputSchema", () => {
  test("parses a contact with its roles", () => {
    const contactId = fakeId("contact");
    const roles = ["booker", "tech"];

    const result = parseForm(
      linkContactInputSchema,
      formData({ contactId, roles: JSON.stringify(roles) }),
    );

    expect(result).toStrictEqual({ success: true, data: { contactId, roles } });
  });

  test("requires a contact", () => {
    const result = parseForm(linkContactInputSchema, formData({ contactId: "" }));

    expect(result).toMatchObject({
      success: false,
      errors: { contactId: "contactRequired" },
    });
  });
});

describe("timetableInputSchema", () => {
  test("parses entries with a boolean fixed flag", () => {
    const entries = [
      { kind: "getin", start: "16:00", end: "", label: "", fixed: true },
      { kind: "show", start: "21:00", end: "22:15", label: faker.lorem.word(), fixed: false },
    ];

    const result = parseForm(timetableInputSchema, formData({ entries: JSON.stringify(entries) }));

    expect(result).toStrictEqual({ success: true, data: { entries } });
  });

  test("sorts the entries by start time", () => {
    const show = { kind: "show", start: "21:00", end: "", label: "", fixed: false };
    const teardown = { kind: "teardown", start: "00:30", end: "", label: "", fixed: false };
    const getin = { kind: "getin", start: "16:00", end: "", label: "", fixed: true };
    const entries = JSON.stringify([teardown, show, getin]);

    const result = parseForm(timetableInputSchema, formData({ entries }));

    expect(result).toStrictEqual({ success: true, data: { entries: [getin, show, teardown] } });
  });

  test("parses a load-in", () => {
    const entries = [{ kind: "loadin", start: "13:00", end: "", label: "", fixed: false }];

    const result = parseForm(timetableInputSchema, formData({ entries: JSON.stringify(entries) }));

    expect(result).toStrictEqual({ success: true, data: { entries } });
  });

  test.for([
    ["a 0/1 flag", { kind: "show", start: "", end: "", label: "", fixed: 1 }],
    ["an invalid time", { kind: "show", start: "25:00", end: "", label: "", fixed: false }],
  ] as const)("rejects %s", ([, entry]) => {
    const result = parseForm(timetableInputSchema, formData({ entries: JSON.stringify([entry]) }));

    expect(result.success).toBe(false);
  });
});

describe("lineupInputSchema", () => {
  test("parses acts with a boolean backline flag", () => {
    const acts = [
      {
        actId: fakeId("act"),
        stageTime: "20:00",
        sharesBackline: true,
      },
    ];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toStrictEqual({ success: true, data: { acts: [{ ...acts[0], fee: null }] } });
  });

  test.for([
    { fee: "", expected: null },
    { fee: "150", expected: 150 },
    { fee: "99,95", expected: 99.95 },
    { fee: "0", expected: 0 },
  ])("reads the support fee $fee", ({ fee, expected }) => {
    const acts = [{ actId: fakeId("act"), stageTime: "", sharesBackline: false, fee }];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toMatchObject({ success: true, data: { acts: [{ fee: expected }] } });
  });

  test.for([
    { fee: "-5", message: "notNegative" },
    { fee: "12,345", message: "thousandsSeparator" },
    { fee: "1234,567", message: "atMostCents" },
  ])("refuses the support fee $fee", ({ fee, message }) => {
    const acts = [{ actId: fakeId("act"), stageTime: "", sharesBackline: false, fee }];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toMatchObject({ success: false, errors: { acts: message } });
  });

  test("requires a band per row", () => {
    const acts = [{ actId: "", stageTime: "", sharesBackline: false }];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toMatchObject({ success: false, errors: { acts: "actRequired" } });
  });
});

describe("statusFilter", () => {
  test.for([
    { param: "confirmed", expected: "confirmed" },
    { param: "cancelled", expected: "cancelled" },
    { param: "requested", expected: "requested" },
    { param: null, expected: null },
    { param: "", expected: null },
    { param: "unknown", expected: null },
  ])("reads the status param $param", ({ param, expected }) => {
    const status = statusFilter(param);

    expect(status).toBe(expected);
  });
});

describe("statusChangeInputSchema", () => {
  test.for([
    { posted: { reason: "  Urlaub  " }, reason: "Urlaub" },
    { posted: { reason: "" }, reason: "" },
  ])("reads the reason $posted.reason", ({ posted, reason }) => {
    const result = parseForm(statusChangeInputSchema, formData(posted));

    expect(result).toStrictEqual({ success: true, data: { reason } });
  });
});
