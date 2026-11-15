import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  gigBasicsInputSchema,
  lineupInputSchema,
  linkContactInputSchema,
  newGigInputSchema,
  gigView,
  statusChangeInputSchema,
  statusFilter,
  timetableInputSchema,
} from "./gig.schema";

const anyMessage: unknown = expect.any(String);
const date = faker.date.future().toISOString().slice(0, 10);

describe("newGigInputSchema", () => {
  test("needs a venue or a title", () => {
    const result = parseForm(newGigInputSchema, formData({ date }));

    expect(result).toMatchObject({
      success: false,
      errors: { venueName: "venueOrName" },
    });
  });

  test("reports only the date when the date is invalid", () => {
    const result = parseForm(newGigInputSchema, formData({ date: "" }));

    expect(result).toStrictEqual({
      success: false,
      errors: { date: "dateRequired" },
      values: { date: "" },
    });
  });

  test("accepts a venue name without a title", () => {
    const venueName = faker.company.name();

    const result = parseForm(newGigInputSchema, formData({ date, venueName: ` ${venueName} ` }));

    expect(result).toStrictEqual({
      success: true,
      data: { title: "", date, venueName, status: "pending" },
    });
  });

  const gig = { date: "2027-06-12", venueName: faker.company.name() };

  test.for(["pending", "confirmed"] as const)("accepts the status %s", (status) => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status }));

    expect(result).toMatchObject({ success: true, data: { status } });
  });

  test("rejects an unknown status", () => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status: "declined" }));

    expect(result).toMatchObject({ success: false, errors: { status: anyMessage } });
  });

  test.for([
    ["2027-05-17", "2027-05-17"],
    ["2027-06-12", "2027-06-12"],
    ["", null],
  ] as const)("keeps the answer-by date %o of a request", ([answerBy, expected]) => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status: "pending", answerBy }));

    expect(result).toMatchObject({ success: true, data: { answerBy: expected } });
  });

  test("rejects an answer-by date after the gig", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ ...gig, status: "pending", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: false, errors: { answerBy: "answerByAfterGig" } });
  });

  test("drops the answer-by date of a confirmed gig", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ ...gig, status: "confirmed", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: true, data: { status: "confirmed", answerBy: null } });
  });
});

describe("gigBasicsInputSchema", () => {
  const basics = { title: faker.music.album(), date, type: "club" };

  test("trims the title and maps an empty venue and tour to null", () => {
    const result = parseForm(
      gigBasicsInputSchema,
      formData({ ...basics, title: ` ${basics.title} `, venueId: "", tourId: "" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { ...basics, venueId: null, tourId: null, notes: "" },
    });
  });

  test("keeps a chosen venue and tour", () => {
    const venueId = faker.string.uuid();
    const tourId = faker.string.uuid();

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

    expect(result).toMatchObject({ success: false, errors: { answerBy: "answerByAfterGig" } });
  });

  test("rejects an answer-by date that is no date", () => {
    const result = parseForm(gigBasicsInputSchema, formData({ ...basics, answerBy: "morgen" }));

    expect(result).toMatchObject({ success: false, errors: { answerBy: "dateRequired" } });
  });
});

describe("linkContactInputSchema", () => {
  test("parses a contact with its roles", () => {
    const contactId = faker.string.uuid();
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
        name: faker.music.artist(),
        link: faker.internet.url(),
        contact: faker.person.fullName(),
        stageTime: "20:00",
        sharesBackline: true,
      },
    ];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toStrictEqual({ success: true, data: { acts } });
  });

  test("rejects a link that is not an http link", () => {
    const acts = [
      {
        name: faker.music.artist(),
        link: "data:text/html,<b>hi</b>",
        contact: "",
        stageTime: "",
        sharesBackline: false,
      },
    ];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toMatchObject({ success: false, errors: { acts: "invalidLink" } });
  });

  test("requires a name per act", () => {
    const acts = [{ name: "", link: "", contact: "", stageTime: "", sharesBackline: false }];

    const result = parseForm(lineupInputSchema, formData({ acts: JSON.stringify(acts) }));

    expect(result).toMatchObject({ success: false, errors: { acts: "nameMissing" } });
  });
});

describe("statusFilter", () => {
  test.for([
    { param: "confirmed", expected: "confirmed" },
    { param: "cancelled", expected: "cancelled" },
    { param: null, expected: null },
    { param: "", expected: null },
    { param: "unknown", expected: null },
  ])("reads the status param $param", ({ param, expected }) => {
    const status = statusFilter(param);

    expect(status).toBe(expected);
  });
});

describe("gigView", () => {
  test.for([
    { param: "calendar", expected: "calendar" },
    { param: "list", expected: "list" },
    { param: null, expected: "list" },
    { param: "grid", expected: "list" },
  ])("reads the view param $param", ({ param, expected }) => {
    const view = gigView(param);

    expect(view).toBe(expected);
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
