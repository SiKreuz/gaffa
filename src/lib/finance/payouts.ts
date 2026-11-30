import { byName } from "#lib/sort.js";

import type { PayoutItem } from "./finance.types";

type Person = PayoutItem["person"];

export type Balance = { person: Person; net: number; items: PayoutItem[] };

const toCents = (euros: number) => Math.round(euros * 100);

const toEuros = (cents: number) => cents / 100;

function signedCents(item: PayoutItem): number {
  const cents = toCents(item.amount);
  return item.kind === "entry" && item.direction === "income" ? 0 - cents : cents;
}

export function itemAmount(item: PayoutItem): number {
  return toEuros(signedCents(item));
}

const isOpen = (item: PayoutItem) =>
  item.paidAt === null && !(item.kind === "share" && toCents(item.amount) === 0);

export function balances(items: readonly PayoutItem[]): Balance[] {
  const byPerson = new Map<Person["id"], { person: Person; cents: number; items: PayoutItem[] }>();
  for (const item of items.filter((open) => isOpen(open))) {
    const fresh = { person: item.person, cents: 0, items: [] };
    const balance = byPerson.get(item.person.id) ?? fresh;
    balance.cents += signedCents(item);
    balance.items.push(item);
    byPerson.set(item.person.id, balance);
  }
  return [...byPerson.values()]
    .map(({ person, cents, items: behind }) => ({ person, net: toEuros(cents), items: behind }))
    .toSorted((a, b) => byName(a.person, b.person));
}

const recentDays = 30;

export function paidSince(now: Date, range: "recent" | "all" = "recent"): Date {
  return range === "all" ? new Date(0) : new Date(now.getTime() - recentDays * 24 * 60 * 60 * 1000);
}

export function payoutTotals(people: readonly Balance[]): { toPay: number; toCollect: number } {
  let toPay = 0;
  let toCollect = 0;
  for (const { net } of people) {
    if (net > 0) {
      toPay += toCents(net);
    } else {
      toCollect -= toCents(net);
    }
  }
  return { toPay: toEuros(toPay), toCollect: toEuros(toCollect) };
}

export function openPayouts(people: readonly Balance[]): { amount: number; people: number } {
  return {
    amount: payoutTotals(people).toPay,
    people: people.filter(({ net }) => net > 0).length,
  };
}
