import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { contentDisposition, fileResponse } from "./fileResponse";

async function stored(root: string) {
  const path = `${root}/${faker.string.uuid()}`;
  await Bun.write(path, faker.lorem.paragraph());
  return Bun.file(path);
}

describe("fileResponse", () => {
  test.for([
    ["Vertrag.pdf", "application/pdf", false, "inline"],
    ["Plot.png", "image/png", false, "inline"],
    ["Vertrag.pdf", "application/pdf", true, "attachment"],
    ["Liste.xlsx", "application/vnd.ms-excel", false, "attachment"],
    ["Notizen.txt", "text/plain", false, "attachment"],
  ] as const)(
    "serves %s (%s, download %s) as %s",
    async ([name, type, download, disposition], { root }) => {
      const response = fileResponse(await stored(root), { name, mimeType: type }, download);

      expect(response.headers.get("Content-Disposition")).toMatch(
        new RegExp(`^${disposition};`, "u"),
      );
      expect(response.headers.get("Content-Type")).toBe(type);
    },
  );

  test("never lets the browser sniff the type", async ({ root }) => {
    const response = fileResponse(
      await stored(root),
      { name: "Rider.pdf", mimeType: "application/pdf" },
      false,
    );

    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  test.for([
    [undefined, "private, no-cache"],
    ["private, max-age=60", "private, max-age=60"],
  ] as const)("caches with %s as %s", async ([cache, expected], { root }) => {
    const response = fileResponse(
      await stored(root),
      { name: "Plot.png", mimeType: "image/png" },
      false,
      cache,
    );

    expect(response.headers.get("Cache-Control")).toBe(expected);
  });

  test("streams the stored file", async ({ root }) => {
    const file = await stored(root);

    const body = await fileResponse(
      file,
      { name: "Rider.pdf", mimeType: "application/pdf" },
      true,
    ).text();

    expect(body).toBe(await file.text());
  });
});

describe("contentDisposition", () => {
  test("keeps umlauts in the encoded name and replaces them in the plain one", () => {
    expect(contentDisposition('Bühne "neu".pdf', true)).toBe(
      `attachment; filename="B_hne _neu_.pdf"; filename*=UTF-8''B%C3%BChne%20%22neu%22.pdf`,
    );
  });

  test("encodes the characters RFC 8187 doesn't allow in the extended name", () => {
    expect(contentDisposition("Bob's (neu)!.pdf", false)).toBe(
      `inline; filename="Bob's (neu)!.pdf"; filename*=UTF-8''Bob%27s%20%28neu%29%21.pdf`,
    );
  });
});
