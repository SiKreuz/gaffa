import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import { errorBody } from "./errors";

const de = getIntlayer("messages", "de");
const en = getIntlayer("messages", "en");

describe("errorBody", () => {
  test("keeps the message of an app error", () => {
    const body = errorBody({ kind: "app", error: { status: 404, message: de.notFound.gig } }, "de");

    expect(body).toBeUndefined();
  });

  test.for([
    { name: "a missing page", status: 404, expected: de.notFound.page },
    { name: "a bad request", status: 405, expected: de.errors.invalidRequest },
    { name: "a framework failure", status: 500, expected: de.errors.unexpected },
  ])("translates $name", ({ status, expected }) => {
    const body = errorBody({ kind: "framework", error: { status, message: "Not Found" } }, "de");

    expect(body).toStrictEqual({ message: expected });
  });

  test("translates an unexpected error into the request's language", () => {
    const body = errorBody({ kind: "unknown", error: new Error(faker.lorem.sentence()) }, "en");

    expect(body).toStrictEqual({ message: en.errors.unexpected });
  });
});
