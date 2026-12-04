import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { uploadError } from "./upload";

describe("uploadError", () => {
  test("reads the file's error from a failure", () => {
    const message = faker.lorem.sentence();

    const error = uploadError({
      type: "failure",
      data: { errors: { file: message } },
    });

    expect(error).toBe(message);
  });

  test("falls back to the form's error", () => {
    const message = faker.lorem.sentence();

    const error = uploadError({ type: "failure", data: { errors: { _: message } } });

    expect(error).toBe(message);
  });

  test.for([
    { type: "success", status: 200 },
    { type: "error", status: 404, error: new Error("gone") },
    { type: "failure", data: { unexpected: true } },
  ] as const)("has no message for a $type result", (result) => {
    expect(uploadError(result)).toBeUndefined();
  });
});
