import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  checkInputSchema,
  engineerShareInputSchema,
  entryScopeInputSchema,
  ledgerEntryInputSchema,
  payoutInputSchema,
  submittedEntryInputSchema,
} from "./finance.schema";

const posted = (overrides: Record<string, string>) =>
  formData({
    direction: "expense",
    category: "travel",
    amount: "96,40",
    date: "2026-11-14",
    note: "",
    ...overrides,
  });

describe("ledgerEntryInputSchema", () => {
  test("reads an amount with a decimal comma and keeps the note", () => {
    const note = faker.lorem.words(3);

    const result = parseForm(ledgerEntryInputSchema, posted({ note }));

    expect(result).toStrictEqual({
      success: true,
      data: {
        direction: "expense",
        category: "travel",
        amount: 96.4,
        date: "2026-11-14",
        note,
        heldById: null,
        removeReceipt: false,
      },
    });
  });

  test("reads who paid", () => {
    const heldById = fakeId("user");

    const result = parseForm(ledgerEntryInputSchema, posted({ heldById }));

    expect(result).toMatchObject({ success: true, data: { heldById } });
  });

  test("ignores an empty file field", () => {
    const data = posted({});
    data.set("receipt", new File([], "", { type: "application/octet-stream" }));

    const result = parseForm(ledgerEntryInputSchema, data);

    expect(result).toMatchObject({ success: true, data: { receipt: undefined } });
  });

  test("ignores an empty file field as the server reads it from a multipart body", async () => {
    const data = posted({});
    data.set("receipt", new File([], "", { type: "application/octet-stream" }));
    const request = new Request("http://localhost", { method: "POST", body: data });

    const result = parseForm(ledgerEntryInputSchema, await request.formData());

    expect(result).toMatchObject({ success: true, data: { receipt: undefined } });
  });

  test.for([
    ["Tankbeleg.jpg", "image/jpeg"],
    ["IMG_0042.HEIC", "image/heic"],
    ["Quittung.pdf", "application/pdf"],
  ] as const)("takes the receipt %s", ([name, type]) => {
    const receipt = new File([faker.lorem.paragraph()], name, { type });
    const data = posted({ removeReceipt: "on" });
    data.set("receipt", receipt);

    const result = parseForm(ledgerEntryInputSchema, data);

    expect(result).toMatchObject({ success: true, data: { receipt, removeReceipt: true } });
  });

  test("refuses a receipt of a type that isn't allowed", () => {
    const data = posted({});
    data.set("receipt", new File(["<svg/>"], "Beleg.svg", { type: "image/svg+xml" }));

    const result = parseForm(ledgerEntryInputSchema, data);

    expect(result).toMatchObject({ success: false, errors: { receipt: "fileTypeNotAllowed" } });
  });

  test.for([
    ["", "amountRequired"],
    ["0", "amountRequired"],
    ["0,00", "amountRequired"],
    ["-5", "notNegative"],
    ["12,345", "atMostCents"],
    ["zwölf", "invalidNumber"],
    ["1e-9", "invalidNumber"],
    ["1e30", "invalidNumber"],
    ["0x10", "invalidNumber"],
    ["0,004", "atMostCents"],
    ["1000000,01", "amountTooLarge"],
  ] as const)("refuses the amount %o with %s", ([amount, message]) => {
    const result = parseForm(ledgerEntryInputSchema, posted({ amount }));

    expect(result).toMatchObject({ success: false, errors: { amount: message } });
  });

  test.for(["0,01", "1234.56", "0.1", "19,99", "1000000"])("accepts the amount %s", (amount) => {
    const result = parseForm(ledgerEntryInputSchema, posted({ amount }));

    expect(result.success).toBe(true);
  });

  test("refuses an unknown category and a missing date", () => {
    const result = parseForm(ledgerEntryInputSchema, posted({ category: "beer", date: "" }));

    expect(result).toMatchObject({ success: false, errors: { date: "dateRequired" } });
    expect(result).toHaveProperty("errors.category");
  });
});

describe("submittedEntryInputSchema", () => {
  test("reads the gig", () => {
    const gigId = fakeId("gig");

    const result = parseForm(submittedEntryInputSchema, posted({ scope: "gig", gigId }));

    expect(result).toMatchObject({ success: true, data: { scope: "gig", gigId } });
  });

  test("reads the tour and leaves out a gig posted with it", () => {
    const tourId = fakeId("tour");
    const data = posted({ scope: "tour", tourId, gigId: fakeId("gig") });

    const result = parseForm(submittedEntryInputSchema, data);

    expect(result).toMatchObject({ success: true, data: { scope: "tour", tourId } });
    expect(result).not.toHaveProperty("data.gigId");
  });

  test("books on the band without gig or tour", () => {
    const data = posted({ scope: "band", gigId: fakeId("gig"), tourId: fakeId("tour") });

    const result = parseForm(submittedEntryInputSchema, data);

    expect(result).toMatchObject({ success: true, data: { scope: "band" } });
    expect(result).not.toHaveProperty("data.gigId");
    expect(result).not.toHaveProperty("data.tourId");
  });

  test.for([
    ["gig", "gigId", "gigRequired"],
    ["tour", "tourId", "tourRequired"],
  ] as const)("asks for the %s", ([scope, field, message]) => {
    const result = parseForm(submittedEntryInputSchema, posted({ scope, [field]: "" }));

    expect(result).toMatchObject({ success: false, errors: { [field]: message } });
  });

  test("refuses an entry without a scope", () => {
    const result = parseForm(submittedEntryInputSchema, posted({ gigId: fakeId("gig") }));

    expect(result).toHaveProperty("errors.scope");
  });
});

describe("entryScopeInputSchema", () => {
  test("reads only the scope of a deleted entry", () => {
    const tourId = fakeId("tour");

    const result = parseForm(entryScopeInputSchema, formData({ scope: "tour", tourId }));

    expect(result).toStrictEqual({ success: true, data: { scope: "tour", tourId } });
  });
});

describe("engineerShareInputSchema", () => {
  test.for([
    { posted: "150,50", amount: 150.5 },
    { posted: "0", amount: 0 },
    { posted: "", amount: null },
  ])("reads $posted as $amount", ({ posted: value, amount }) => {
    const result = parseForm(engineerShareInputSchema, formData({ engineerShare: value }));

    expect(result).toStrictEqual({ success: true, data: { engineerShare: amount } });
  });

  test.for(["-5", "1000000,01", "12,345", "abc"])("refuses %s", (value) => {
    const result = parseForm(engineerShareInputSchema, formData({ engineerShare: value }));

    expect(result.success).toBe(false);
  });
});

describe("payoutInputSchema", () => {
  test("reads the ticked entries and shares", () => {
    const items = [
      { kind: "entry", id: fakeId("ledgerEntry") },
      { kind: "share", id: fakeId("share") },
    ];

    const result = parseForm(payoutInputSchema, formData({ items: JSON.stringify(items) }));

    expect(result).toStrictEqual({ success: true, data: { items } });
  });

  test("refuses an item of another kind", () => {
    const items = [{ kind: "gig", id: fakeId("gig") }];

    const result = parseForm(payoutInputSchema, formData({ items: JSON.stringify(items) }));

    expect(result.success).toBe(false);
  });
});

describe("checkInputSchema", () => {
  const items = [{ kind: "entry", id: fakeId("ledgerEntry") }];

  test("reads the entries, the check and that it is set", () => {
    const ticked = formData({ items: JSON.stringify(items), check: "booked", on: "on" });

    const result = parseForm(checkInputSchema, ticked);

    expect(result).toStrictEqual({ success: true, data: { items, check: "booked", on: true } });
  });

  test("reads a missing flag as clearing the check", () => {
    const result = parseForm(checkInputSchema, formData({ items: "[]", check: "filed" }));

    expect(result).toStrictEqual({ success: true, data: { items: [], check: "filed", on: false } });
  });

  test.for(["paid", ""])("refuses the check %o", (check) => {
    const result = parseForm(checkInputSchema, formData({ items: JSON.stringify(items), check }));

    expect(result.success).toBe(false);
  });
});
