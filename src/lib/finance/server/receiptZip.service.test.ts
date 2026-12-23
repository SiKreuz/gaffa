import { strFromU8, unzipSync } from "fflate";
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
const byteOrderMark = String.fromCodePoint(65_279);

function rowsOf(csv: Uint8Array | undefined): string[][] {
  assert(csv);
  const text = strFromU8(csv).replace(byteOrderMark, "").trimEnd();
  return text.split("\r\n").map((row) => row.split(";"));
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
    const files = unzipSync(zip.bytes);
    const paths = Object.keys(files).filter((path) => path !== de.overview);

    const fuelPath = paths.find((path) => path.startsWith("02_"));
    assert(fuelPath !== undefined);

    expect(paths.map((path) => path.slice(0, 3)).toSorted(compareText)).toStrictEqual([
      "00_",
      "02_",
    ]);
    expect(strFromU8(files[fuelPath] ?? new Uint8Array())).toBe(await fuel.text());
    expect(
      rowsOf(files[de.overview])
        .map((cells) => cells.at(-1) ?? "")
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

    assert(once && twice);

    expect(Object.keys(unzipSync(once.bytes))).toHaveLength(3);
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
