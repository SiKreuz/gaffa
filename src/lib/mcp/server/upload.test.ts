import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { transaction } from "#lib/server/db.js";
import { insertMember, toolContext, uploadTokenOf } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { storedRoles } from "#lib/user/roles.js";

import { tools } from "./tools";
import { receiveUpload } from "./upload";

const uploadGigFile = tools.find(({ name }) => name === "upload_gig_file");

describe("receiving an upload", () => {
  test("refuses it once the person lost the role", async ({ db, root, insertGig }) => {
    assert(uploadGigFile);
    const { id: gigId } = await insertGig();
    const booking = await insertMember(db, ["booking"]);
    const link = await uploadGigFile.call(
      { gigId, fileName: "rider.pdf" },
      toolContext(db, booking),
    );
    assert(link.ok);
    await transaction(db, (tx) =>
      tx.orm.User.where({ id: booking.id }).updateFirst({ roles: storedRoles([]) }),
    );
    const body = new Blob([faker.lorem.paragraphs()], { type: "application/pdf" });

    const received = await receiveUpload(db, root, uploadTokenOf(link.data), () =>
      Promise.resolve(body),
    );

    expect(received.ok).toBe(false);
    expect(await listAttachments(db, { gigId })).toStrictEqual([]);
  });
});
