import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { fakeId } from "#lib/testing/ids.js";

import { invoiceInputSchema } from "./invoice.schema";

const pdf = () => new File([faker.lorem.paragraph()], "rechnung.pdf", { type: "application/pdf" });

function form(fields: Record<string, string | File>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, value);
  }
  return data;
}

describe("invoiceInputSchema", () => {
  test("takes the file, the chosen shares and no person", () => {
    const shares = [fakeId("share"), fakeId("share")];

    const result = parseForm(
      invoiceInputSchema,
      form({ file: pdf(), shares: JSON.stringify(shares) }),
    );

    assert(result.success);

    expect([result.data.shares, result.data.userId]).toStrictEqual([shares, null]);
  });

  test("takes the person finance uploads for", () => {
    const userId = fakeId("user");

    const result = parseForm(
      invoiceInputSchema,
      form({ file: pdf(), shares: JSON.stringify([fakeId("share")]), userId }),
    );

    assert(result.success);

    expect(result.data.userId).toBe(userId);
  });

  test("refuses an invoice without a share", () => {
    const result = parseForm(invoiceInputSchema, form({ file: pdf(), shares: "[]" }));

    assert(!result.success);

    expect(result.errors.shares).toBe("sharesRequired");
  });

  test("refuses an invoice without a file", () => {
    const result = parseForm(
      invoiceInputSchema,
      form({ shares: JSON.stringify([fakeId("share")]) }),
    );

    assert(!result.success);

    expect(result.errors.file).toBe("fileRequired");
  });
});
