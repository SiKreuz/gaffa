import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { venueIdSchema } from "#lib/ids.js";
import { fakeId } from "#lib/testing/ids.js";

import { formError, quickCreateResult, withCreated } from "./quickCreate";

describe("quickCreateResult", () => {
  test("returns what the action created", () => {
    const created = { id: fakeId("venue"), name: faker.company.name(), city: "" };

    const result = quickCreateResult({ type: "success", data: { created } }, venueIdSchema);

    expect(result).toStrictEqual({ ok: true, created });
  });

  test("returns the field errors of a failure", () => {
    const errors = { name: faker.lorem.sentence() };

    const result = quickCreateResult({ type: "failure", data: { errors } }, venueIdSchema);

    expect(result).toStrictEqual({ ok: false, errors });
  });

  test.for([
    { type: "success", data: { created: { id: 1 } } },
    { type: "failure", data: { other: true } },
    { type: "error" },
    { type: "redirect" },
  ] as const)("returns no field errors for an unusable $type result", (outcome) => {
    const result = quickCreateResult(outcome, venueIdSchema);

    expect(result).toStrictEqual({ ok: false, errors: {} });
  });
});

function buildCreated() {
  return { id: fakeId("venue"), name: faker.company.name(), city: faker.location.city() };
}

describe("withCreated", () => {
  test("adds created entities after the known ones, each id once", () => {
    const first = buildCreated();
    const second = buildCreated();
    const third = buildCreated();

    const merged = withCreated([first, second], [second, third, third]);

    expect(merged).toStrictEqual([first, second, third]);
  });
});

describe("formError", () => {
  const shown = ["name", "city"];
  const fallback = faker.lorem.sentence();
  const message = faker.lorem.sentence();

  test("falls back when the failure names no error", () => {
    const error = formError({}, shown, fallback);

    expect(error).toBe(fallback);
  });

  test.for(["_", "link"])("shows the error for %s, which has no field", (key) => {
    const error = formError({ name: faker.lorem.word(), [key]: message }, shown, fallback);

    expect(error).toBe(message);
  });

  test("leaves errors of shown fields to their fields", () => {
    const error = formError({ name: message, city: message }, shown, fallback);

    expect(error).toBeUndefined();
  });
});
