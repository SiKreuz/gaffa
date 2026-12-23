import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { listGigFiles } from "./attachment.service";
import { bandDocumentFolder, filePath } from "./attachmentStore";
import {
  addBandDocument,
  deleteBandDocument,
  listBandDocuments,
  openBandDocument,
  replaceBandDocument,
  setBandDocumentOnEveryGig,
} from "./bandDocument.service";

function pdf(name = `${faker.system.fileName({ extensionCount: 0 })}.pdf`): File {
  return new File([faker.lorem.paragraphs()], name, { type: "application/pdf" });
}

function stored(root: string): Promise<string[]> {
  return Array.fromAsync(new Bun.Glob("*").scan(`${root}/band-documents`));
}

const document = (file = pdf()) => ({
  title: faker.lorem.words(2),
  kind: "rider" as const,
  file,
  updatedById: null,
});

describe("band document service", () => {
  test("adds a document as version 1, switched on, in insertion order", async ({ db, root }) => {
    const [first, second] = [document(), document()];

    await addBandDocument(db, root, first);
    await addBandDocument(db, root, second);
    const documents = await listBandDocuments(db);

    expect(documents.map(({ title }) => title)).toStrictEqual([first.title, second.title]);
    expect(documents[0]).toMatchObject({
      kind: "rider",
      name: first.file.name,
      mimeType: "application/pdf",
      size: first.file.size,
      version: 1,
      onEveryGig: true,
    });
  });

  test("serves the stored file", async ({ db, root }) => {
    const added = document();
    const id = await addBandDocument(db, root, added);

    const found = await openBandDocument(db, root, id);

    expect(await found?.file.text()).toBe(await added.file.text());
  });

  test("replaces the file with a new version and removes the old one", async ({ db, root }) => {
    const id = await addBandDocument(db, root, document());
    const [oldFile] = await stored(root);
    const next = pdf("Rider_2027.pdf");

    const replaced = await replaceBandDocument(db, root, id, { file: next, updatedById: null });
    const found = await openBandDocument(db, root, id);

    expect(replaced).toBe(true);
    expect(found?.document).toMatchObject({ name: "Rider_2027.pdf", version: 2 });
    expect(await found?.file.text()).toBe(await next.text());

    const files = await stored(root);

    expect(files).toHaveLength(1);
    expect(files).not.toContain(oldFile);
  });

  test("returns false and keeps no file for an unknown document", async ({ db, root }) => {
    const replaced = await replaceBandDocument(db, root, fakeId("bandDocument"), {
      file: pdf(),
      updatedById: null,
    });

    expect(replaced).toBe(false);
    expect(await stored(root)).toStrictEqual([]);
  });

  test("switches a document off and lists only switched-on ones for gigs", async ({ db, root }) => {
    const off = await addBandDocument(db, root, document());
    const on = await addBandDocument(db, root, document());

    await setBandDocumentOnEveryGig(db, off, false);
    const forGigs = await listBandDocuments(db, { onEveryGig: true });
    const all = await listBandDocuments(db);

    expect(forGigs.map(({ id }) => id)).toStrictEqual([on]);
    expect(all.find(({ id }) => id === off)?.onEveryGig).toBe(false);
  });

  test("returns false when switching an unknown document", async ({ db }) => {
    expect(await setBandDocumentOnEveryGig(db, fakeId("bandDocument"), true)).toBe(false);
  });

  test("deletes row and file, and a second delete does nothing", async ({ db, root }) => {
    const id = await addBandDocument(db, root, document());
    const found = await openBandDocument(db, root, id);
    assert(found);

    await deleteBandDocument(db, root, id);
    await deleteBandDocument(db, root, id);

    expect(await listBandDocuments(db)).toStrictEqual([]);
    expect(await stored(root)).toStrictEqual([]);
  });

  test("finds nothing when the file is gone from disk", async ({ db, root }) => {
    const id = await addBandDocument(db, root, document());
    const [fileId] = await stored(root);
    assert(fileId !== undefined);
    await Bun.file(filePath(root, bandDocumentFolder, fileId)).delete();

    expect(await openBandDocument(db, root, id)).toBeUndefined();
  });

  test("shows switched-on documents on every gig, past ones included", async ({
    db,
    root,
    insertGig,
  }) => {
    const on = await addBandDocument(db, root, document());
    const off = await addBandDocument(db, root, document());
    await setBandDocumentOnEveryGig(db, off, false);
    const { id } = await insertGig({ date: "2020-05-01" });

    const { bandDocuments } = await listGigFiles(db, { id, venue: null });

    expect(bandDocuments.map((shown) => shown.id)).toStrictEqual([on]);
  });
});
