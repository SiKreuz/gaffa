import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { listBandDocuments } from "#lib/attachment/server/bandDocument.service.js";
import { callAs, uploadTokenOf } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { receiveUpload } from "./upload";

const pdf = () =>
  Promise.resolve(new Blob([faker.lorem.paragraphs()], { type: "application/pdf" }));

describe("upload links", () => {
  test("adds a file to a gig", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const fileName = `${faker.system.fileName({ extensionCount: 0 })}.pdf`;
    const link = await callAs(db, ["booking"], "upload_gig_file", {
      gigId,
      fileName,
      kind: "rider",
    });
    assert(link.ok);

    await receiveUpload(db, root, uploadTokenOf(link.data), pdf);

    expect(await listAttachments(db, { gigId })).toMatchObject([{ name: fileName, kind: "rider" }]);
  });

  test("adds a band document", async ({ db, root }) => {
    const title = faker.lorem.words(2);
    const link = await callAs(db, ["booking"], "upload_band_document", {
      title,
      fileName: "info.pdf",
      kind: "other",
    });
    assert(link.ok);

    await receiveUpload(db, root, uploadTokenOf(link.data), pdf);

    expect(await listBandDocuments(db)).toMatchObject([{ title }]);
  });

  test("takes one upload per link", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const link = await callAs(db, ["booking"], "upload_gig_file", { gigId, fileName: "a.pdf" });
    assert(link.ok);
    const token = uploadTokenOf(link.data);
    await receiveUpload(db, root, token, pdf);

    const again = await receiveUpload(db, root, token, pdf);

    expect(again.ok).toBe(false);
    expect(await listAttachments(db, { gigId })).toHaveLength(1);
  });

  test("refuses a link for an unknown gig", async ({ db }) => {
    const link = await callAs(db, ["booking"], "upload_gig_file", {
      gigId: fakeId("gig"),
      fileName: "a.pdf",
    });

    expect(link.ok).toBe(false);
  });

  test("refuses a file the form would refuse", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const link = await callAs(db, ["booking"], "upload_gig_file", { gigId, fileName: "run.exe" });
    assert(link.ok);

    const received = await receiveUpload(db, root, uploadTokenOf(link.data), pdf);

    expect(received.ok).toBe(false);
    expect(await listAttachments(db, { gigId })).toStrictEqual([]);
  });
});
