import { assert, describe, expect, test } from "vitest";
import { z } from "zod";

import { checkbox, number, text } from "#lib/forms.js";

import { formInput, merged, toFormData } from "./formInput";

describe("toFormData", () => {
  test("posts values the way a form would", () => {
    const form = toFormData({
      name: "Roxy",
      capacity: 450,
      catering: true,
      parking: false,
      venueId: null,
      notes: undefined,
      timetable: [{ label: "Get-in" }],
    });

    expect(Object.fromEntries(form)).toStrictEqual({
      name: "Roxy",
      capacity: "450",
      catering: "on",
      timetable: '[{"label":"Get-in"}]',
    });
  });
});

describe("merged", () => {
  test("lets the changes win over the current values", () => {
    const result = merged({ name: "Old", city: "Ulm" }, { name: "New", city: undefined });

    expect(result).toStrictEqual({ name: "New", city: "Ulm" });
  });

  test("clears a value set to null", () => {
    const result = merged({ capacity: 300 }, { capacity: null });

    expect(result).toStrictEqual({ capacity: null });
  });
});

describe("formInput", () => {
  const schema = z.object({ name: text(10), capacity: number, catering: checkbox });

  test("parses through the form schema", () => {
    const result = formInput(schema, { name: " Roxy ", capacity: 4.5, catering: true });

    expect(result).toStrictEqual({
      ok: true,
      data: { name: "Roxy", capacity: 4.5, catering: true },
    });
  });

  test("names each invalid field with an English message", () => {
    const result = formInput(schema, { name: "x".repeat(11), capacity: -1 });

    assert(!result.ok);

    expect(result.error).toMatch(/^Invalid input: name: .+; capacity: .+$/u);
  });
});
