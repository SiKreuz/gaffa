import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";
import { z } from "zod";

import { venueIdSchema } from "#lib/ids.js";
import { formData } from "#lib/testing/formData.js";

import {
  checkbox,
  decimal,
  failure,
  failureMessage,
  fieldFailure,
  integer,
  isoDate,
  jsonList,
  link,
  maxLength,
  number,
  optionalId,
  optionalIsoDate,
  parseForm,
  required,
  requiredLink,
  sectionErrors,
  text,
  time,
} from "./forms";

const sampleSchema = z.object({
  price: number,
  count: integer,
  start: time,
  note: text(10),
  done: checkbox,
  tags: jsonList(z.string()),
});

describe("parseForm", () => {
  test("parses decimal commas, empty fields, checkboxes and JSON lists", () => {
    const result = parseForm(
      sampleSchema,
      formData({ price: "12,50", count: "", note: " hi ", done: "on", tags: '["a","b"]' }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { price: 12.5, count: null, start: "", note: "hi", done: true, tags: ["a", "b"] },
    });
  });

  test("reports the first error per field together with the posted values", () => {
    const values = { price: "abc", count: "1,5", start: "25:00", note: "x".repeat(11) };

    const result = parseForm(sampleSchema, formData(values));

    expect(result).toMatchObject({
      success: false,
      errors: {
        price: "invalidNumber",
        count: "wholeNumber",
        start: "invalidTime",
      },
      values,
    });
  });

  test("passes posted files to the schema but not back as values", () => {
    const file = new File([faker.lorem.sentence()], faker.system.fileName());
    const data = formData({ note: "hi" });
    data.set("file", file);

    const result = parseForm(z.object({ file: z.instanceof(File), note: z.number() }), data);

    expect(result).toMatchObject({ success: false, values: { note: "hi" } });
    expect(result).not.toHaveProperty("values.file");
    expect(result).not.toHaveProperty("errors.file");
  });

  test("rejects negative numbers", () => {
    const result = parseForm(sampleSchema, formData({ price: "-1" }));

    expect(result).toMatchObject({ success: false, errors: { price: "notNegative" } });
  });

  test.for(["1e3", "1,5e2", "0x10", "Infinity", "1.234,5"])(
    "rejects %s as no plain decimal number",
    (price) => {
      const result = parseForm(sampleSchema, formData({ price }));

      expect(result).toMatchObject({ success: false, errors: { price: "invalidNumber" } });
    },
  );

  test.for([
    ["7", 7],
    ["0,5", 0.5],
    [",5", 0.5],
    ["12.", 12],
    ["1000000", 1_000_000],
    ["0,004", 0.004],
    ["1234,567", 1234.567],
  ] as const)("reads %s as %d", ([price, expected]) => {
    const result = parseForm(sampleSchema, formData({ price }));

    expect(result).toMatchObject({ success: true, data: { price: expected } });
  });

  test.for(["1.500", "1,500", "12.345", "+1.500", " 1.000 "])(
    "refuses %o, which may be meant as thousands",
    (value) => {
      const result = parseForm(sampleSchema, formData({ price: value, count: value }));

      expect(result).toMatchObject({
        success: false,
        errors: { price: "thousandsSeparator", count: "thousandsSeparator" },
      });
    },
  );

  test("rejects numbers above a million", () => {
    const values = { price: "1000000,01", count: "9".repeat(308) };

    const result = parseForm(sampleSchema, formData(values));

    expect(result).toMatchObject({
      success: false,
      errors: { price: "numberTooLarge", count: "numberTooLarge" },
    });
  });
});

describe("decimal", () => {
  test.for([
    ["1,799", 1.799],
    ["1.799", 1.799],
    ["", null],
  ] as const)("reads %o as %o", ([value, expected]) => {
    const result = decimal.safeParse(value);

    expect(result).toStrictEqual({ success: true, data: expected });
  });
});

describe.for([
  ["isoDate", isoDate],
  ["optionalIsoDate", optionalIsoDate],
] as const)("%s", ([, schema]) => {
  test.for(["1970-01-01", "2100-12-31"])("accepts %s", (date) => {
    const result = schema.safeParse(date);

    expect(result).toStrictEqual({ success: true, data: date });
  });

  test.for(["0000-01-01", "1969-12-31", "2101-01-01", "9999-12-31"])("rejects %s", (date) => {
    const result = schema.safeParse(date);

    expect(result.error?.issues[0]?.message).toBe("dateOutOfRange");
  });
});

describe("form failures", () => {
  test("puts a message that belongs to no field under _", () => {
    const message = "Es konnte keine Route berechnet werden.";

    const result = failure(message, "travel");

    expect(result).toStrictEqual({ section: "travel", errors: { _: message }, values: {} });
  });
});

describe("failureMessage", () => {
  const message = "Diese Anfrage ist nicht mehr offen.";

  test.for([
    { data: { section: "request", errors: { _: message }, values: {} }, expected: message },
    { data: { section: "request", errors: { date: message }, values: {} }, expected: null },
    { data: { section: "request", success: true }, expected: null },
    { data: undefined, expected: null },
  ])("reads the form-wide message of $data", ({ data, expected }) => {
    const result = failureMessage(data);

    expect(result).toBe(expected);
  });
});

describe("fieldFailure", () => {
  const message = "Bitte gib eine Zahl an.";

  test.for([
    { data: { errors: { price: message, _: "" }, values: {} }, expected: message },
    { data: { errors: { _: message }, values: {} }, expected: undefined },
    { data: undefined, expected: undefined },
  ])("reads the message of one field of $data", ({ data, expected }) => {
    const result = fieldFailure(data, "price");

    expect(result).toBe(expected);
  });
});

describe("sectionErrors", () => {
  const errors = { price: "invalidNumber" };

  test.for([
    { form: { section: "deal", errors, values: {} }, section: "deal", expected: errors },
    { form: { section: "tech", errors, values: {} }, section: "deal", expected: {} },
    { form: { section: "deal", success: true }, section: "deal", expected: {} },
    { form: null, section: "deal", expected: {} },
  ])("returns the errors of $section for $form", ({ form, section, expected }) => {
    const result = sectionErrors(form, section);

    expect(result).toStrictEqual(expected);
  });
});

// oxlint-disable-next-line no-script-url -- the scheme under test
const scriptUrl = "javascript:alert(1)";

describe("link", () => {
  test.for([
    { value: "https://venue.example.org", expected: "https://venue.example.org" },
    { value: " http://venue.example.org/tickets ", expected: "http://venue.example.org/tickets" },
    { value: "www.venue.example.org", expected: "https://www.venue.example.org" },
    {
      value: "tickets.example.com:8443/show",
      expected: "https://tickets.example.com:8443/show",
    },
    { value: "", expected: "" },
  ])("accepts $value", ({ value, expected }) => {
    const result = link.safeParse(value);

    expect(result).toStrictEqual({ success: true, data: expected });
  });

  test("treats a missing value as empty", () => {
    const result = parseForm(z.object({ website: link }), formData({}));

    expect(result).toStrictEqual({ success: true, data: { website: "" } });
  });

  test.for([scriptUrl, "data:text/html,<b>hi</b>", "ftp://files.example.org", "kein link"])(
    "rejects %s",
    (value) => {
      const result = link.safeParse(value);

      expect(result.error?.issues[0]?.message).toBe("invalidLink");
    },
  );
});

describe("requiredLink", () => {
  test("adds https to a link without a scheme", () => {
    const result = requiredLink.safeParse("tickets.example.org");

    expect(result).toStrictEqual({ success: true, data: "https://tickets.example.org" });
  });

  test.for(["", scriptUrl])("rejects %o", (value) => {
    const result = requiredLink.safeParse(value);

    expect(result.error?.issues[0]?.message).toBe("invalidLink");
  });
});

describe("maxLength", () => {
  test.for([100, 5000])("returns the limit of text(%i)", (max) => {
    const limit = maxLength(text(max));

    expect(limit).toBe(max);
  });
});

describe("text that is too long", () => {
  test.for([
    ["text", text(5)],
    ["required", required("nameRequired", 5)],
  ] as const)("is named by %s", ([, schema]) => {
    const result = schema.safeParse("sechs!");

    expect(result.error?.issues[0]?.message).toBe("tooLong");
  });
});

describe("optionalId", () => {
  const venueId = optionalId(venueIdSchema);

  test.for([undefined, ""])("turns %o into null", (value) => {
    const result = venueId.parse(value);

    expect(result).toBeNull();
  });

  test("keeps a posted id", () => {
    const id = faker.string.uuid();

    const result = venueId.parse(id);

    expect(result).toBe(id);
  });
});
