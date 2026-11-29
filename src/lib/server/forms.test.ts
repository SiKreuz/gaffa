import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import { contactIdSchema, gigIdSchema } from "#lib/ids.js";
import { formData } from "#lib/testing/formData.js";
import { buildAuthUser } from "#lib/testing/roles.js";

import { invalid, message, postedId, routeId, signedInUser } from "./forms";

const de = getIntlayer("messages", "de");
const en = getIntlayer("messages", "en");

describe("invalid", () => {
  test("translates the field errors and keeps the posted values under the section", () => {
    const parsed = { errors: { price: "invalidNumber" }, values: { price: "abc" } };

    const result = invalid(parsed, "deal", "en");

    expect(result).toStrictEqual({
      section: "deal",
      errors: { price: en.validation.invalidNumber },
      values: { price: "abc" },
    });
  });

  test("leaves out the section when a page has a single form", () => {
    const parsed = { errors: { name: "nameRequired" }, values: { name: "" } };

    const result = invalid(parsed, undefined, "de");

    expect(result).toStrictEqual({
      errors: { name: de.validation.nameRequired },
      values: { name: "" },
    });
  });

  test("shows a generic message for an error without a message id", () => {
    const parsed = { errors: { kind: "Invalid option" }, values: {} };

    const result = invalid(parsed, undefined, "de");

    expect(result.errors).toStrictEqual({ kind: de.validation.invalid });
  });
});

describe("message", () => {
  test.for([
    ["de", de.errors.noUpcomingGig],
    ["en", en.errors.noUpcomingGig],
  ] as const)("translates an error into %s", ([locale, expected]) => {
    expect(message("noUpcomingGig", locale)).toBe(expected);
  });
});

describe("postedId", () => {
  const id = "0199f3a4-5b6c-7d8e-9f01-23456789abcd";

  test("returns the posted id", () => {
    const result = postedId(gigIdSchema, formData({ id }));

    expect(result).toBe(id);
  });

  test("reads the id from another field", () => {
    const result = postedId(contactIdSchema, formData({ contactId: id }), "contactId");

    expect(result).toBe(id);
  });

  test.for<Record<string, string>>([{}, { id: "" }, { id: "not-an-id" }])(
    "answers %o with a 400",
    (values) => {
      expect(() => postedId(gigIdSchema, formData(values), "id", "de")).toThrow(
        expect.objectContaining({ status: 400 }),
      );
    },
  );
});

describe("routeId", () => {
  test("returns the id from the path", () => {
    const id = "0199f3a4-5b6c-7d8e-9f01-23456789abcd";

    const result = routeId(gigIdSchema, id, "gig", "de");

    expect(result).toBe(id);
  });

  test("answers a malformed id with a 404", () => {
    expect(() => routeId(gigIdSchema, "not-an-id", "gig", "de")).toThrow(
      expect.objectContaining({ status: 404 }),
    );
  });
});

describe("signedInUser", () => {
  test("returns the signed-in user", () => {
    const user = buildAuthUser("viewer");

    const result = signedInUser({ user }, "de");

    expect(result).toBe(user);
  });

  test("answers 401 without a user", () => {
    expect(() => signedInUser({ user: null }, "de")).toThrow(
      expect.objectContaining({ status: 401 }),
    );
  });
});
