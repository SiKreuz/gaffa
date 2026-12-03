import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import {
  buildGigChoice,
  buildPerson,
  buildTodoEntry,
  onBand,
  onGig,
} from "#lib/testing/financeFixtures.js";

import { overviewCsv } from "./receiptZip";
import type { PlannedReceipt } from "./receiptZip";

const byteOrderMark = String.fromCodePoint(65_279);
const rowsOf = (csv: string) => csv.replace(byteOrderMark, "").split("\r\n");
const at = new Date("2026-11-20T10:00:00Z");
const de = getIntlayer("receiptZip", "de");

const nuernberg = buildGigChoice({
  date: "2026-11-20",
  venue: { name: "Kulturzentrum", city: "Nürnberg" },
});

describe("overviewCsv", () => {
  const lena = buildPerson({ name: "Lena" });
  const fuel = buildTodoEntry({
    scope: onGig(nuernberg),
    date: "2026-11-20",
    direction: "expense",
    category: "travel",
    amount: 84.2,
    note: "=Sprit",
    heldBy: lena,
    filedAt: at,
    bookedAt: null,
    settledAt: null,
  });
  const fee = buildTodoEntry({
    scope: onGig(nuernberg),
    date: "2026-11-21",
    direction: "income",
    category: "fee",
    amount: 600,
    note: "",
    heldBy: null,
    filedAt: null,
    bookedAt: at,
    settledAt: at,
  });
  const strings = buildTodoEntry({
    scope: onBand,
    date: "2026-11-03",
    direction: "expense",
    category: "gear",
    amount: 19.9,
    note: "Saiten",
    heldBy: null,
    filedAt: null,
    bookedAt: null,
    settledAt: null,
  });
  const items: PlannedReceipt[] = [
    { entry: fuel, path: "a.jpg" },
    { entry: fee, path: null },
    { entry: strings, path: null },
  ];

  test("starts with a byte order mark and the headers, and ends every row with CRLF", () => {
    const csv = overviewCsv(items, "de");

    expect(csv.startsWith(byteOrderMark)).toBe(true);
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(rowsOf(csv)[0]).toBe(
      "Datum;Gig, Tour oder Band;Kategorie;Notiz;Person;Einnahme;Ausgabe;Bezahlt;Abgelegt;In EÜR;Ausgeglichen;Beleg",
    );
  });

  test("writes one line per entry with its checks and receipt", () => {
    const rows = rowsOf(overviewCsv(items, "de"));

    expect(rows.slice(1, 4)).toStrictEqual([
      "20.11.2026;Kulturzentrum, Nürnberg;Reise;'=Sprit;Lena;;84,20;Selbst bezahlt;ja;nein;nein;a.jpg",
      `21.11.2026;Kulturzentrum, Nürnberg;Gage;;${de.bandAccount};600,00;;${de.bandAccount};nein;ja;ja;${de.missing}`,
      `03.11.2026;Band;Equipment;Saiten;${de.bandAccount};;19,90;${de.bandAccount};nein;nein;${de.notNeeded};${de.missing}`,
    ]);
  });

  test("writes cash a person holds and English labels", () => {
    const cash = { ...fee, heldBy: lena };

    const rows = rowsOf(overviewCsv([{ entry: cash, path: null }], "en"));

    expect(rows[0]?.startsWith("Date;")).toBe(true);
    expect(rows[1]).toBe(
      "21.11.2026;Kulturzentrum, Nürnberg;Fee;;Lena;600,00;;Cash held;no;yes;yes;Receipt missing",
    );
  });
});
