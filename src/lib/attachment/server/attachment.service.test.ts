import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import type { AttachmentId, GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  createAttachment,
  deleteAttachment,
  listAttachments,
  openAttachment,
} from "./attachment.service";
import { filePath, gigFolder } from "./attachmentStore";

function pdf(name = `${faker.system.fileName({ extensionCount: 0 })}.pdf`): File {
  return new File([faker.lorem.paragraphs()], name, { type: "application/pdf" });
}

const stored = (root: string, gigId: GigId, id: AttachmentId) =>
  Bun.file(filePath(root, gigFolder(gigId), id));

describe("attachment service", () => {
  test("stores the file and lists it with kind, size and uploader", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const user = await insertUser({ name: "Lena Vogt" });
    const file = pdf();

    const created = await createAttachment(
      db,
      root,
      { gigId },
      {
        file,
        kind: "rider",
        uploadedById: user.id,
      },
    );
    const [attachment] = await listAttachments(db, { gigId });

    expect(created).toBe(true);
    expect(attachment).toMatchObject({
      name: file.name,
      kind: "rider",
      mimeType: "application/pdf",
      size: file.size,
      uploadedBy: "Lena",
    });

    assert(attachment);

    expect(await stored(root, gigId, attachment.id).text()).toBe(await file.text());
  });

  test("lists the newest file first", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const [first, second] = [pdf("first.pdf"), pdf("second.pdf")];

    for (const file of [first, second]) {
      await createAttachment(db, root, { gigId }, { file, kind: "other", uploadedById: null });
    }
    const names = (await listAttachments(db, { gigId })).map(({ name }) => name);

    expect(names).toStrictEqual(["second.pdf", "first.pdf"]);
  });

  test("returns false and stores nothing for an unknown gig", async ({ db, root }) => {
    const gigId = fakeId("gig");

    const created = await createAttachment(
      db,
      root,
      { gigId },
      {
        file: pdf(),
        kind: "other",
        uploadedById: null,
      },
    );

    expect(created).toBe(false);
    expect(await Bun.file(`${root}/attachments/${gigId}`).exists()).toBe(false);
  });

  test("removes the file again when the row can't be written", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();

    const upload = createAttachment(
      db,
      root,
      { gigId },
      {
        file: pdf(),
        kind: "other",
        uploadedById: fakeId("user"),
      },
    );

    await expect(upload).rejects.toThrow("FOREIGN KEY");
    expect(await Array.fromAsync(new Bun.Glob("**").scan(`${root}/attachments`))).toStrictEqual([]);
  });

  test("deletes the row and the file, and a second delete does nothing", async ({
    db,
    root,
    insertGig,
  }) => {
    const { id: gigId } = await insertGig();
    await createAttachment(db, root, { gigId }, { file: pdf(), kind: "other", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);

    await deleteAttachment(db, root, { owner: { gigId }, id: attachment.id });
    await deleteAttachment(db, root, { owner: { gigId }, id: attachment.id });

    expect(await listAttachments(db, { gigId })).toStrictEqual([]);
    expect(await stored(root, gigId, attachment.id).exists()).toBe(false);
  });

  test("keeps a file when it's deleted through another gig", async ({ db, root, insertGig }) => {
    const [{ id: gigId }, other] = [await insertGig(), await insertGig()];
    await createAttachment(db, root, { gigId }, { file: pdf(), kind: "other", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);

    await deleteAttachment(db, root, { owner: { gigId: other.id }, id: attachment.id });

    expect(await listAttachments(db, { gigId })).toHaveLength(1);
    expect(await stored(root, gigId, attachment.id).exists()).toBe(true);
  });

  test("removes the gig's files when the gig is deleted", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    await createAttachment(db, root, { gigId }, { file: pdf(), kind: "other", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);

    await deleteGig(db, root, gigId);

    expect(await stored(root, gigId, attachment.id).exists()).toBe(false);

    const rows = await db.orm.Attachment.where({ gigId }).all();

    expect(rows).toStrictEqual([]);
  });

  test("keeps the attachment when its uploader is removed", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const user = await insertUser();
    await createAttachment(
      db,
      root,
      { gigId },
      {
        file: pdf(),
        kind: "other",
        uploadedById: user.id,
      },
    );

    await transaction(db, (tx) => tx.orm.User.where({ id: user.id }).deleteFirst());
    const [attachment] = await listAttachments(db, { gigId });

    expect(attachment?.uploadedBy).toBeNull();
  });
});

describe("opening an attachment", () => {
  test("finds the file of the gig", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const file = pdf();
    await createAttachment(db, root, { gigId }, { file, kind: "rider", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);

    const found = await openAttachment(db, root, { owner: { gigId }, id: attachment.id });

    expect(found?.attachment).toStrictEqual(attachment);
    expect(await found?.file.text()).toBe(await file.text());
  });

  test("finds nothing through another gig", async ({ db, root, insertGig }) => {
    const [{ id: gigId }, other] = [await insertGig(), await insertGig()];
    await createAttachment(db, root, { gigId }, { file: pdf(), kind: "other", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);

    const found = await openAttachment(db, root, { owner: { gigId: other.id }, id: attachment.id });

    expect(found).toBeUndefined();
  });

  test("finds nothing when the file is gone from disk", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    await createAttachment(db, root, { gigId }, { file: pdf(), kind: "other", uploadedById: null });
    const [attachment] = await listAttachments(db, { gigId });
    assert(attachment);
    await stored(root, gigId, attachment.id).delete();

    const found = await openAttachment(db, root, { owner: { gigId }, id: attachment.id });

    expect(found).toBeUndefined();
  });
});
