import { chmod } from "node:fs/promises";

import { strFromU8, unzipSync } from "fflate";
import { getIntlayer } from "intlayer";
import { assert, describe, expect } from "vitest";

import { actor, buildExpenseInput, receiptFile } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { addEntry } from "./ledger.service";
import { receiptZip } from "./receiptZip.service";

const de = getIntlayer("receiptZip", "de");
const byteOrderMark = String.fromCodePoint(65_279);

function lastCells(csv: Uint8Array | undefined): string[] {
  assert(csv);
  const rows = strFromU8(csv).replace(byteOrderMark, "").trimEnd().split("\r\n");
  return rows.map((row) => row.split(";").at(-1) ?? "");
}

async function storedFile(root: string): Promise<string> {
  const [stored] = await Array.fromAsync(new Bun.Glob("*").scan(`${root}/receipts`));
  assert(stored !== undefined);
  return `${root}/receipts/${stored}`;
}

const losses = {
  removed: (path: string) => Bun.file(path).delete(),
  unreadable: (path: string) => chmod(path, 0),
};

describe("receipt files", () => {
  test.for(["removed", "unreadable"] as const)(
    "leaves a receipt that is %s out and marks it missing",
    async (loss, { db, root, insertUser }) => {
      const { id: treasurer } = await insertUser();
      const input = buildExpenseInput({ date: "2026-11-03", receipt: receiptFile() });
      await addEntry(db, root, { actor: actor(treasurer) }, input);
      await losses[loss](await storedFile(root));

      const zip = await receiptZip(db, root, { kind: "month", month: "2026-11" }, "de");
      assert(zip);
      const files = unzipSync(zip.bytes);

      expect(zip.name).toBe("band-2026-11.zip");
      expect(Object.keys(files)).toStrictEqual([de.overview]);
      expect(lastCells(files[de.overview])[1]).toBe(de.missing);
    },
  );

  test.for(["0226-11", "2150-11"])(
    "packs a receipt dated in %s, outside the ZIP's date range",
    async (month, { db, root, insertUser }) => {
      const { id: treasurer } = await insertUser();
      const input = buildExpenseInput({ date: `${month}-20`, receipt: receiptFile() });
      await addEntry(db, root, { actor: actor(treasurer) }, input);

      const zip = await receiptZip(db, root, { kind: "month", month }, "de");
      assert(zip);

      expect(Object.keys(unzipSync(zip.bytes))).toHaveLength(2);
    },
  );
});
