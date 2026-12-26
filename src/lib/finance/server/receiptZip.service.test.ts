import { getIntlayer } from "intlayer";
import { assert, describe, expect } from "vitest";

import { actor, buildExpenseInput, putOnTour, receiptFile } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { compareText } from "#lib/sort.js";
import { fakeId } from "#lib/testing/ids.js";

import { setChecks } from "./check.service";
import { addEntry } from "./ledger.service";
import { listAllEntries } from "./ledgerList.service";
import { receiptZip } from "./receiptZip.service";

const de = getIntlayer("receiptZip", "de");

async function rowsOf(csv: File | undefined): Promise<string[][]> {
  assert(csv);
  const text = await csv.text();
  return text
    .trimEnd()
    .split("\r\n")
    .map((row) => row.split(";"));
}

describe("receiptZip", () => {
  test("packs a tour's receipts into a folder per gig and its own, with an overview", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const [first, last] = [
      await insertGig({ date: "2026-10-01" }),
      await insertGig({ date: "2026-10-04" }),
    ];
    const tourId = await putOnTour(db, [last, first]);
    const by = actor(treasurer);
    const [fuel, bus] = [receiptFile("Sprit.jpg"), receiptFile("Bus.pdf")];
    await addEntry(db, root, { gigId: last.id, actor: by }, buildExpenseInput({ receipt: fuel }));
    await addEntry(db, root, { gigId: first.id, actor: by }, buildExpenseInput());
    await addEntry(db, root, { tourId, actor: by }, buildExpenseInput({ receipt: bus }));

    const zip = await receiptZip(db, root, { kind: "tour", tourId }, "de");
    assert(zip);
    const files = await new Bun.Archive(zip.bytes).files();
    const paths = [...files.keys()].filter((path) => path !== de.overview);

    const fuelPath = paths.find((path) => path.startsWith("02_"));
    assert(fuelPath !== undefined);

    expect(paths.map((path) => path.slice(0, 3)).toSorted(compareText)).toStrictEqual([
      "00_",
      "02_",
    ]);
    expect(await files.get(fuelPath)?.text()).toBe(await fuel.text());
    expect(
      (await rowsOf(files.get(de.overview)))
        .flatMap((cells) => cells.slice(-1))
        .toSorted(compareText),
    ).toStrictEqual([de.columns.receipt, de.missing, ...paths].toSorted(compareText));
  });

  test("packs every entry of a gig, done or not, the same way twice, and ticks nothing", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const { id: gigId } = await insertGig({ date: "2025-03-01" });
    const by = { gigId, actor: actor(treasurer) };
    await addEntry(db, root, by, buildExpenseInput({ receipt: receiptFile() }));
    await addEntry(db, root, by, buildExpenseInput({ receipt: receiptFile() }));
    const items = (await listAllEntries(db)).map((entry) => ({
      kind: "entry" as const,
      id: entry.id,
    }));
    await setChecks(db, { items, check: "filed", on: true }, treasurer);
    await setChecks(db, { items, check: "booked", on: true }, treasurer);
    const before = await listAllEntries(db);

    const once = await receiptZip(db, root, { kind: "gig", gigId }, "de");
    const twice = await receiptZip(db, root, { kind: "gig", gigId }, "de");

    assert(once);
    assert(twice);

    expect((await new Bun.Archive(once.bytes).files()).size).toBe(3);
    expect(once.bytes).toStrictEqual(twice.bytes);
    expect(await listAllEntries(db)).toStrictEqual(before);
  });

  test("stamps each file with noon on its day", async ({ db, root, insertGig, insertUser }) => {
    const { id: treasurer } = await insertUser();
    const date = "2026-03-08";
    const { id: gigId } = await insertGig({ date });
    const input = buildExpenseInput({ date, receipt: receiptFile() });
    await addEntry(db, root, { gigId, actor: actor(treasurer) }, input);

    const zip = await receiptZip(db, root, { kind: "gig", gigId }, "de");
    assert(zip);
    const header = new DataView(zip.bytes.buffer, zip.bytes.byteOffset);

    expect(header.getUint16(10, true)).toBe(12 << 11);
    expect(header.getUint16(12, true)).toBe(((2026 - 1980) << 9) | (3 << 5) | 8);
  });

  test("finds nothing for a gig on a tour, an unknown tour or an empty month", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const gig = await insertGig();
    await putOnTour(db, [gig]);
    await addEntry(db, root, { gigId: gig.id, actor: actor(treasurer) }, buildExpenseInput());

    const found = await Promise.all([
      receiptZip(db, root, { kind: "gig", gigId: gig.id }, "de"),
      receiptZip(db, root, { kind: "tour", tourId: fakeId("tour") }, "de"),
      receiptZip(db, root, { kind: "month", month: "1999-01" }, "de"),
    ]);

    expect(found).toStrictEqual([undefined, undefined, undefined]);
  });
});
