import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import {
  createAttachment,
  deleteAttachment,
  listAttachments,
  openAttachment,
} from "./attachment.service";
import { filePath, venueFolder } from "./attachmentStore";

function pdf(): File {
  return new File(
    [faker.lorem.paragraphs()],
    `${faker.system.fileName({ extensionCount: 0 })}.pdf`,
  );
}

const upload = (file = pdf()) => ({ file, kind: "stagePlot" as const, uploadedById: null });

describe("venue attachments", () => {
  test("stores a venue's file under the venue's folder", async ({ db, root, insertVenue }) => {
    const { id: venueId } = await insertVenue();
    const file = pdf();

    await createAttachment(db, root, { venueId }, upload(file));
    const [attachment] = await listAttachments(db, { venueId });
    assert(attachment);

    expect(attachment).toMatchObject({ name: file.name, kind: "stagePlot" });
    const stored = Bun.file(`${root}/attachments/venues/${venueId}/${attachment.id}`);
    expect(await stored.text()).toBe(await file.text());
  });

  test("keeps venue and gig files apart", async ({ db, root, insertVenue, insertGig }) => {
    const { id: venueId } = await insertVenue();
    const { id: gigId } = await insertGig({ venueId });
    await createAttachment(db, root, { venueId }, upload());

    const [attachment] = await listAttachments(db, { venueId });
    assert(attachment);
    const gigFiles = await listAttachments(db, { gigId });
    const throughGig = await openAttachment(db, root, { owner: { gigId }, id: attachment.id });

    expect(gigFiles).toStrictEqual([]);
    expect(throughGig).toBeUndefined();
  });

  test("returns false for an unknown venue", async ({ db, root }) => {
    const created = await createAttachment(db, root, { venueId: faker.string.uuid() }, upload());

    expect(created).toBe(false);
  });

  test("refuses an attachment for a gig and a venue at once", async ({
    db,
    root,
    insertVenue,
    insertGig,
  }) => {
    const { id: venueId } = await insertVenue();
    const { id: gigId } = await insertGig();
    const both = { gigId, venueId };

    await expect(createAttachment(db, root, both, upload())).rejects.toThrow("exactly one");
    expect(await listAttachments(db, { gigId })).toStrictEqual([]);
  });

  test("deletes a venue's file from the venue and the disk", async ({ db, root, insertVenue }) => {
    const { id: venueId } = await insertVenue();
    await createAttachment(db, root, { venueId }, upload());
    const [attachment] = await listAttachments(db, { venueId });
    assert(attachment);

    await deleteAttachment(db, root, { owner: { venueId }, id: attachment.id });

    expect(await listAttachments(db, { venueId })).toStrictEqual([]);
    expect(await Bun.file(filePath(root, venueFolder(venueId), attachment.id)).exists()).toBe(
      false,
    );
  });

  test("removes the venue's files when the venue is deleted", async ({ db, root, insertVenue }) => {
    const { id: venueId } = await insertVenue();
    await createAttachment(db, root, { venueId }, upload());
    const [attachment] = await listAttachments(db, { venueId });
    assert(attachment);

    await deleteVenue(db, root, venueId);

    expect(await Bun.file(filePath(root, venueFolder(venueId), attachment.id)).exists()).toBe(
      false,
    );
    expect(await db.orm.Attachment.where({ venueId }).all()).toStrictEqual([]);
  });
});
