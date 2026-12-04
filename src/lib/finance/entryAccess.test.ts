import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildLedgerEntry } from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  asksIfPaid,
  entryAccess,
  entryState,
  isOwnEntry,
  lockedByChecks,
  mayChange,
  mayEnter,
  payerOf,
  shownState,
} from "./entryAccess";

const me = fakeId("user");
const other = fakeId("user");
const person = (id = me) => ({ id, name: faker.person.firstName() });
const settledAt = new Date("2026-11-20T10:00:00Z");

describe("entryAccess", () => {
  test.for([
    [["viewer", "admin"], "all"],
    [["viewer", "finance"], "all"],
    [["viewer", "booking"], "own"],
    [["viewer"], "own"],
    [["crew"], "paidByMe"],
  ] as const)("gives %o access to %s entries", ([roles, access]) => {
    expect(entryAccess(roles)).toBe(access);
  });
});

describe("mayEnter", () => {
  test.for([
    ["all", "income", other, true],
    ["all", "expense", null, true],
    ["own", "expense", me, true],
    ["own", "expense", null, true],
    ["own", "expense", other, false],
    ["own", "income", null, false],
    ["own", "income", me, false],
    ["paidByMe", "expense", me, true],
    ["paidByMe", "expense", null, false],
    ["paidByMe", "expense", other, false],
    ["paidByMe", "income", me, false],
  ] as const)("lets %s enter an %s held by %s: %s", ([access, direction, heldById, allowed]) => {
    const result = mayEnter(access, me, { direction, heldById, category: "gear" });

    expect(result).toBe(allowed);
  });

  test.for([
    ["all", "fee", null, true],
    ["own", "fee", null, false],
    ["own", "merch", null, false],
    ["own", "buyout", null, false],
    ["paidByMe", "fee", null, false],
    ["own", "support", null, false],
    ["paidByMe", "support", null, false],
    ["own", "travel", null, true],
    ["own", "fee", "fee", true],
    ["paidByMe", "merch", "merch", true],
    ["own", "fee", "travel", false],
  ] as const)(
    "lets %s use the category %s, keeping %s: %s",
    ([access, category, kept, allowed]) => {
      const result = mayEnter(access, me, { direction: "expense", heldById: me, category }, kept);

      expect(result).toBe(allowed);
    },
  );
});

describe("isOwnEntry", () => {
  test.for([
    ["paid by me", { heldBy: person(), createdById: other }, true],
    ["booked by me on the band account", { heldBy: null, createdById: me }, true],
    ["booked by me for someone else", { heldBy: person(other), createdById: me }, false],
    ["booked by someone else on the band account", { heldBy: null, createdById: other }, false],
  ] as const)("counts an entry %s as mine: %s", ([, entry, own]) => {
    expect(isOwnEntry(entry, me)).toBe(own);
  });
});

describe("mayChange", () => {
  test.for([
    ["all", { heldBy: person(other), createdById: other }, true],
    ["all", { heldBy: person(other), createdById: other, settledAt }, false],
    ["own", { heldBy: person(), createdById: me }, true],
    ["own", { heldBy: null, createdById: me }, true],
    ["own", { heldBy: person(), createdById: other }, true],
    ["own", { heldBy: person(other), createdById: me }, false],
    ["own", { heldBy: null, createdById: other }, false],
    ["own", { heldBy: person(), createdById: me, direction: "income" }, false],
    ["own", { heldBy: person(), createdById: me, settledAt }, false],
    ["paidByMe", { heldBy: person(), createdById: me }, true],
    ["paidByMe", { heldBy: person(), createdById: other }, true],
    ["paidByMe", { heldBy: null, createdById: me }, false],
    ["paidByMe", { heldBy: person(), createdById: me, settledAt }, false],
    ["paidByMe", { heldBy: person(), createdById: other, direction: "income" }, false],
    ["all", { heldBy: null, createdById: other, filedAt: settledAt }, true],
    ["all", { heldBy: null, createdById: other, bookedAt: settledAt }, true],
    ["own", { heldBy: person(), createdById: me, filedAt: settledAt }, false],
    ["own", { heldBy: null, createdById: me, bookedAt: settledAt }, false],
    ["paidByMe", { heldBy: person(), createdById: me, filedAt: settledAt }, false],
  ] as const)("lets %s change %o: %s", ([access, overrides, allowed]) => {
    const entry = buildLedgerEntry({ direction: "expense", settledAt: null, ...overrides });

    expect(mayChange(access, me, entry)).toBe(allowed);
  });
});

describe("lockedByChecks", () => {
  test.for([
    ["own", { heldBy: person(), createdById: me, filedAt: settledAt }, true],
    ["own", { heldBy: person(), createdById: me, bookedAt: settledAt }, true],
    ["own", { heldBy: person(), createdById: me, settledAt }, true],
    ["paidByMe", { heldBy: person(), createdById: me, filedAt: settledAt }, true],
    ["own", { heldBy: person(), createdById: me }, false],
    ["own", { heldBy: person(other), createdById: other, filedAt: settledAt }, false],
    ["all", { heldBy: person(), createdById: me, filedAt: settledAt }, false],
  ] as const)("tells %s that %o is locked by a check: %s", ([access, overrides, locked]) => {
    const entry = buildLedgerEntry({ direction: "expense", ...overrides });

    expect(lockedByChecks(access, me, entry)).toBe(locked);
  });
});

describe("asksIfPaid", () => {
  test.for([
    ["a band-account expense", "all", "expense", true, true],
    ["a member's band-account expense", "own", "expense", true, true],
    ["an expense a person paid", "all", "expense", false, false],
    ["band-account income", "all", "income", true, false],
    ["the sound engineer's receipt", "paidByMe", "expense", true, false],
  ] as const)("asks for %s: %s", ([, access, direction, onBandAccount, asked]) => {
    expect(asksIfPaid(access, direction, onBandAccount)).toBe(asked);
  });
});

describe("entryState", () => {
  test.for([
    ["nothing on the band account", { heldBy: null }, null],
    ["open while someone is owed", { heldBy: person(), settledAt: null }, "open"],
    ["paid back once settled", { heldBy: person(), settledAt }, "paidBack"],
    [
      "handed in once cash is settled",
      { direction: "income", heldBy: person(), settledAt },
      "handedIn",
    ],
  ] as const)("is %s", ([, overrides, state]) => {
    expect(entryState(buildLedgerEntry(overrides))).toBe(state);
  });
});

describe("shownState", () => {
  test.for([
    ["received once band-account income is settled", "income", null, settledAt, "received"],
    ["nothing while band-account income is open", "income", null, null, null],
    ["nothing for a band-account expense", "expense", null, settledAt, null],
    ["paid back for money a person laid out", "expense", person(), settledAt, "paidBack"],
  ] as const)("is %s", ([, direction, heldBy, settled, state]) => {
    expect(shownState(buildLedgerEntry({ direction, heldBy, settledAt: settled }))).toBe(state);
  });

  test.for([
    ["open while a band-account expense is still to pay", null, "open"],
    ["paid once it is settled", settledAt, "paid"],
  ] as const)("is %s for an expense to pay later", ([, settled, state]) => {
    const entry = buildLedgerEntry({ direction: "expense", payLater: true, settledAt: settled });

    expect(shownState(entry)).toBe(state);
  });
});

describe("payerOf", () => {
  const lena = person();

  test.for([
    ["the band account", { heldBy: null }, { kind: "band" }],
    [
      "the person who paid",
      { direction: "expense", heldBy: lena },
      { kind: "paidBy", name: lena.name },
    ],
    [
      "the person holding the cash",
      { direction: "income", heldBy: lena },
      { kind: "cashWith", name: lena.name },
    ],
  ] as const)("names %s", ([, overrides, payer]) => {
    expect(payerOf(buildLedgerEntry(overrides))).toStrictEqual(payer);
  });
});
