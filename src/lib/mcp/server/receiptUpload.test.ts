import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listAllEntries } from "#lib/finance/server/ledgerList.service.js";
import { actor, buildExpenseInput, settleEntry } from "#lib/server/financeTesting.js";
import { insertMember, toolContext, uploadTokenOf } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";

import { tools } from "./tools";
import { receiveUpload } from "./upload";

const uploadReceipt = tools.find(({ name }) => name === "upload_receipt");

describe("receipt uploads", () => {
  test("hands in a receipt for an own open expense", async ({ db, root, insertGig }) => {
    assert(uploadReceipt);
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);
    await addEntry(
      db,
      root,
      { actor: actor(viewer.id, "own"), gigId },
      buildExpenseInput({ heldById: viewer.id }),
    );
    const [entry] = await listAllEntries(db);
    assert(entry);
    const fileName = `${faker.system.fileName({ extensionCount: 0 })}.pdf`;
    const link = await uploadReceipt.call({ entryId: entry.id, fileName }, toolContext(db, viewer));
    assert(link.ok);
    const body = new Blob([faker.lorem.paragraphs()], { type: "application/pdf" });

    const received = await receiveUpload(db, root, uploadTokenOf(link.data), () =>
      Promise.resolve(body),
    );

    expect(received.ok).toBe(true);

    const [after] = await listAllEntries(db);

    expect(after?.receipt?.name).toBe(fileName);
  });

  test("keeps every other field of the entry", async ({ db, root, insertGig }) => {
    assert(uploadReceipt);
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);
    const expense = buildExpenseInput({ heldById: viewer.id });
    await addEntry(db, root, { actor: actor(viewer.id, "own"), gigId }, expense);
    const [entry] = await listAllEntries(db);
    assert(entry);
    const link = await uploadReceipt.call(
      { entryId: entry.id, fileName: "beleg.pdf" },
      toolContext(db, viewer),
    );
    assert(link.ok);
    const body = new Blob([faker.lorem.paragraphs()], { type: "application/pdf" });

    await receiveUpload(db, root, uploadTokenOf(link.data), () => Promise.resolve(body));

    const [after] = await listAllEntries(db);
    const { receipt: _before, ...unchanged } = entry;

    expect(after).toMatchObject(unchanged);
  });

  test("gives no link for a settled entry", async ({ db, root, insertGig }) => {
    assert(uploadReceipt);
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const finance = await insertMember(db, ["finance"]);
    const expense = buildExpenseInput({ heldById: finance.id });
    await addEntry(db, root, { actor: actor(finance.id), gigId }, expense);
    const [entry] = await listAllEntries(db);
    assert(entry);
    await settleEntry(db, entry.id, finance.id);

    const link = await uploadReceipt.call(
      { entryId: entry.id, fileName: "beleg.pdf" },
      toolContext(db, finance),
    );

    expect(link.ok).toBe(false);
  });
});
