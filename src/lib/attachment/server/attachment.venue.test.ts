import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import {
  createAttachment,
  deleteAttachment,
  listAttachments,
  listGigFiles,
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
    const created = await createAttachment(db, root, { venueId: fakeId("venue") }, upload());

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

  test("lists the files of the gig's current venue", async ({
    db,
    root,
    insertVenue,
    insertGig,
  }) => {
    const [first, second] = [await insertVenue(), await insertVenue()];
    const { id: gigId } = await insertGig({ venueId: first.id });
    await createAttachment(db, root, { venueId: first.id }, upload());
    await createAttachment(db, root, { venueId: second.id }, upload());
    const [secondFile] = await listAttachments(db, { venueId: second.id });

    await updateBasics(db, gigId, buildGigBasicsInput({ venueId: second.id }));
    const gig = await getGig(db, gigId);
    assert(gig);
    const { files, venueFiles } = await listGigFiles(db, gig);

    expect(files).toStrictEqual([]);
    expect(venueFiles).toStrictEqual([secondFile]);
  });

  test("lists no venue files for a gig without a venue", async ({ db, insertGig }) => {
    const { id } = await insertGig({ venueId: null });

    const { venueFiles } = await listGigFiles(db, { id, venue: null });

    expect(venueFiles).toStrictEqual([]);
  });
});
