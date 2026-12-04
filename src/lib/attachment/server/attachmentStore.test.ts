import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { filePath, gigFolder, removeFile, removeFolder, saveFile } from "./attachmentStore";

describe("attachment store", () => {
  test("saves a file under the gig's folder", async ({ root }) => {
    const gigId = fakeId("gig");
    const id = faker.string.uuid();
    const content = faker.lorem.paragraph();

    await saveFile(root, gigFolder(gigId), id, new Blob([content]));
    const saved = await Bun.file(`${root}/attachments/${gigId}/${id}`).text();

    expect(saved).toBe(content);
  });

  test("removes a file, and a missing file is no error", async ({ root }) => {
    const folder = gigFolder(fakeId("gig"));
    const id = faker.string.uuid();
    await saveFile(root, folder, id, new Blob(["x"]));

    await removeFile(root, folder, id);
    await removeFile(root, folder, id);

    expect(await Bun.file(filePath(root, folder, id)).exists()).toBe(false);
  });

  test("removes a whole folder", async ({ root }) => {
    const folder = gigFolder(fakeId("gig"));
    const id = faker.string.uuid();
    await saveFile(root, folder, id, new Blob(["x"]));

    await removeFolder(root, folder);
    await removeFolder(root, folder);

    expect(await Bun.file(filePath(root, folder, id)).exists()).toBe(false);
  });

  test.for(["..", "../etc", "a/b", ""])("refuses the path segment %o", (segment, { root }) => {
    expect(() => filePath(root, ["attachments", segment], faker.string.uuid())).toThrow(
      "Unsafe path segment",
    );
  });
});
