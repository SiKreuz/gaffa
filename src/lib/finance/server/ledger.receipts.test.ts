import { assert, describe, expect } from "vitest";

import { actor, buildExpenseInput, receiptFile } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { addEntry, deleteEntry, updateEntry } from "./ledger.service";
import { listGigEntries } from "./ledgerList.service";
import { openReceipt } from "./receipt.service";

function stored(root: string): Promise<string[]> {
  return Array.fromAsync(new Bun.Glob("*").scan(`${root}/receipts`));
}

describe("receipts", () => {
  test("stores the receipt with its entry and serves it", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    const receipt = receiptFile("Tankbeleg.HEIC");
    await addEntry(db, root, { gigId, actor: actor(me) }, buildExpenseInput({ receipt }));
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    const found = await openReceipt(db, root, { id: entry.id, actor: actor(me, "own") });

    expect(entry.receipt).toStrictEqual({
      name: "Tankbeleg.HEIC",
      mimeType: "image/heic",
      size: receipt.size,
    });
    expect(await found?.file.text()).toBe(await receipt.text());
  });

  test("removes the stored file when the entry is refused or its gig is unknown", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [me, other] = [await insertUser(), await insertUser()];
    const refused = buildExpenseInput({ heldById: other.id, receipt: receiptFile() });
    const lost = buildExpenseInput({ receipt: receiptFile() });

    await addEntry(db, root, { gigId, actor: actor(me.id, "own") }, refused);
    await addEntry(db, root, { gigId: fakeId("gig"), actor: actor(me.id) }, lost);

    expect(await stored(root)).toStrictEqual([]);
  });

  test("removes the stored file when writing the entry fails", async ({ db, root, insertGig }) => {
    const { id: gigId } = await insertGig();
    const withFile = buildExpenseInput({ receipt: receiptFile() });

    await expect(
      addEntry(db, root, { gigId, actor: actor(fakeId("user")) }, withFile),
    ).rejects.toThrow(/FOREIGN KEY/u);
    expect(await stored(root)).toStrictEqual([]);
  });

  test("replaces a receipt and removes the old file", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    await addEntry(
      db,
      root,
      { gigId, actor: actor(me) },
      buildExpenseInput({ receipt: receiptFile() }),
    );
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const receipt = receiptFile("Quittung.pdf");

    await updateEntry(
      db,
      root,
      { gigId, id: entry.id, actor: actor(me) },
      buildExpenseInput({ receipt }),
    );
    const [updated] = await listGigEntries(db, gigId);
    const found = await openReceipt(db, root, { id: entry.id, actor: actor(me) });

    expect(updated?.receipt?.name).toBe("Quittung.pdf");
    expect(await found?.file.text()).toBe(await receipt.text());
    expect(await stored(root)).toHaveLength(1);
  });

  test("keeps the receipt on a save without a file and drops it on request", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    await addEntry(
      db,
      root,
      { gigId, actor: actor(me) },
      buildExpenseInput({ receipt: receiptFile() }),
    );
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const target = { gigId, id: entry.id, actor: actor(me) };

    await updateEntry(db, root, target, buildExpenseInput());
    const [kept] = await listGigEntries(db, gigId);
    await updateEntry(db, root, target, buildExpenseInput({ removeReceipt: true }));
    const [dropped] = await listGigEntries(db, gigId);

    expect(kept?.receipt).toStrictEqual(entry.receipt);
    expect(dropped?.receipt).toBeNull();
    expect(await stored(root)).toStrictEqual([]);
  });

  test("keeps the old receipt when a change is refused", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [editor, member] = [await insertUser(), await insertUser()];
    await addEntry(
      db,
      root,
      { gigId, actor: actor(editor.id) },
      buildExpenseInput({ receipt: receiptFile() }),
    );
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    const outcome = await updateEntry(
      db,
      root,
      { gigId, id: entry.id, actor: actor(member.id, "own") },
      buildExpenseInput({ receipt: receiptFile() }),
    );

    expect(outcome).toBe("refused");
    expect(await stored(root)).toHaveLength(1);
  });

  test("removes the receipt with its entry", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    await addEntry(
      db,
      root,
      { gigId, actor: actor(me) },
      buildExpenseInput({ receipt: receiptFile() }),
    );
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    await deleteEntry(db, root, { gigId, id: entry.id, actor: actor(me) });

    expect(await stored(root)).toStrictEqual([]);
  });

  test("serves a receipt to every band member but to crew only their own", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id: gigId } = await insertGig();
    const [editor, viewer, crew] = [await insertUser(), await insertUser(), await insertCrew()];
    const by = { gigId, actor: actor(editor.id) };
    await addEntry(db, root, by, buildExpenseInput({ heldById: crew.id, receipt: receiptFile() }));
    await addEntry(
      db,
      root,
      by,
      buildExpenseInput({ heldById: editor.id, receipt: receiptFile() }),
    );
    const entries = await listGigEntries(db, gigId);
    const crews = entries.find((entry) => entry.heldBy?.id === crew.id);
    const editors = entries.find((entry) => entry.heldBy?.id === editor.id);
    assert(crews);
    assert(editors);

    const served = await Promise.all([
      openReceipt(db, root, { id: editors.id, actor: actor(viewer.id, "own") }),
      openReceipt(db, root, { id: crews.id, actor: actor(crew.id, "paidByMe") }),
      openReceipt(db, root, { id: editors.id, actor: actor(crew.id, "paidByMe") }),
      openReceipt(db, root, { id: fakeId("ledgerEntry"), actor: actor(editor.id) }),
    ]);

    expect(served.map((found) => found !== undefined)).toStrictEqual([true, true, false, false]);
  });

  test("has nothing to serve for an entry without a receipt", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    await addEntry(db, root, { gigId, actor: actor(me) }, buildExpenseInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    const found = await openReceipt(db, root, { id: entry.id, actor: actor(me) });

    expect(found).toBeUndefined();
  });
});
