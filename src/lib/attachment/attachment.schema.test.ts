import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { attachmentInputSchema } from "./attachment.schema";

function upload(file?: File, kind = "rider"): FormData {
  const data = formData({ kind });
  if (file) {
    data.set("file", file);
  }
  return data;
}

describe("attachmentInputSchema", () => {
  test("parses a kind and an allowed file", () => {
    const file = new File([faker.lorem.paragraph()], "Rider.pdf", { type: "application/pdf" });

    const result = parseForm(attachmentInputSchema, upload(file));

    expect(result).toStrictEqual({ success: true, data: { kind: "rider", file } });
  });

  test("asks for a file when none is posted", () => {
    const result = parseForm(attachmentInputSchema, upload());

    expect(result).toMatchObject({ success: false, errors: { file: "fileRequired" } });
  });

  test("rejects a file type that isn't allowed", () => {
    const file = new File(["<svg/>"], "Plot.svg", { type: "image/svg+xml" });

    const result = parseForm(attachmentInputSchema, upload(file));

    expect(result).toMatchObject({ success: false, errors: { file: "fileTypeNotAllowed" } });
  });

  test("rejects an unknown kind", () => {
    const file = new File(["x"], "Rider.pdf");

    const result = parseForm(attachmentInputSchema, upload(file, "poster"));

    expect(result).toHaveProperty("errors.kind");
  });
});
