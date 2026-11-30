import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildEntryItem, buildPerson, buildShareItem } from "#lib/testing/financeFixtures.js";

import { balances, itemAmount, openPayouts, paidSince, payoutTotals } from "./payouts";

const simon = buildPerson({ name: "Simon" });
const lena = buildPerson({ name: "Lena" });
const jonas = buildPerson({ name: "Jonas" });
const mara = buildPerson({ name: "Mara" });
const tobi = buildPerson({ name: "Tobi" });

const share = (person = buildPerson(), amount = 150.53) => buildShareItem({ person, amount });

const paidOut = (person = buildPerson(), amount = 0) =>
  buildEntryItem({ person, amount, direction: "expense" });

const cashHeld = (person = buildPerson(), amount = 0) =>
  buildEntryItem({ person, amount, direction: "income", category: "merch" });

const kabelsalat = [
  ...[simon, lena, jonas, mara, tobi].map((person) => share(person)),
  paidOut(simon, 51.8),
  cashHeld(lena, 235),
  paidOut(jonas, 96.4),
  paidOut(jonas, 12),
];

describe("itemAmount", () => {
  test.for([
    ["a share", share(simon, 150.53), 150.53],
    ["money paid out of pocket", paidOut(simon, 51.8), 51.8],
    ["cash held", cashHeld(lena, 235), -235],
  ] as const)("signs %s", ([, item, expected]) => {
    expect(itemAmount(item)).toBe(expected);
  });
});

describe("balances", () => {
  test("nets the Leipzig example per person, sorted by name", () => {
    const result = balances(kabelsalat).map(({ person, net }) => [person.name, net]);

    expect(result).toStrictEqual([
      ["Jonas", 258.93],
      ["Lena", -84.47],
      ["Mara", 150.53],
      ["Simon", 202.33],
      ["Tobi", 150.53],
    ]);
  });

  test("keeps the items behind each amount", () => {
    const [jonasBalance] = balances(kabelsalat);

    expect(jonasBalance?.items.map((item) => item.amount)).toStrictEqual([150.53, 96.4, 12]);
  });

  test("sums odd cents without float drift", () => {
    const person = buildPerson();

    const result = balances([paidOut(person, 0.1), paidOut(person, 0.2), share(person, 0.01)]);

    expect(result.map(({ net }) => net)).toStrictEqual([0.31]);
  });

  test("lists a person who only owes the band with a negative amount", () => {
    const result = balances([cashHeld(lena, 80.05)]);

    expect(result.map(({ person, net }) => [person.id, net])).toStrictEqual([[lena.id, -80.05]]);
  });

  test("leaves out paid items and people with nothing open", () => {
    const paid = { paidAt: faker.date.recent(), paidBy: faker.person.firstName() };

    const result = balances([
      buildShareItem({ person: mara, ...paid }),
      buildEntryItem({ person: simon, ...paid }),
      share(simon, 20),
    ]);

    expect(result.map(({ person, net }) => [person.id, net])).toStrictEqual([[simon.id, 20]]);
  });

  test("skips shares of nothing, which only record who played", () => {
    const result = balances([share(tobi, 0), share(mara, 0), paidOut(mara, 5)]);

    expect(result.map(({ person, items }) => [person.id, items.length])).toStrictEqual([
      [mara.id, 1],
    ]);
  });
});

describe("payoutTotals", () => {
  test("adds what is still to pay and what is still to collect", () => {
    const totals = payoutTotals(balances(kabelsalat));

    expect(totals).toStrictEqual({ toPay: 762.32, toCollect: 84.47 });
  });

  test("is zero without open items", () => {
    expect(payoutTotals([])).toStrictEqual({ toPay: 0, toCollect: 0 });
  });
});

describe("openPayouts", () => {
  test("sums what the band still owes and counts the people it owes", () => {
    const open = openPayouts(balances(kabelsalat));

    expect(open).toStrictEqual({ amount: 762.32, people: 4 });
  });

  test("is empty without open items", () => {
    expect(openPayouts([])).toStrictEqual({ amount: 0, people: 0 });
  });
});

describe("paidSince", () => {
  test("goes back 30 days", () => {
    const since = paidSince(new Date("2026-11-29T12:00:00Z"));

    expect(since).toStrictEqual(new Date("2026-10-30T12:00:00Z"));
  });

  test("goes back to the beginning when all are asked for", () => {
    const since = paidSince(new Date("2026-11-29T12:00:00Z"), "all");

    expect(since).toStrictEqual(new Date(0));
  });
});
