import { todayIso } from "#lib/format.js";
import type { UserId } from "#lib/ids.js";
import { compareText } from "#lib/sort.js";

import { invoiceAmount, invoiceDone, sumOf } from "./invoice";
import type { Invoice } from "./invoice.types";
import type { TodoGroup } from "./todo";

export const todoKinds = ["entries", "invoices"] as const;

export type TodoKind = (typeof todoKinds)[number];

type InvoiceGroup = {
  kind: "invoice";
  key: string;
  date: string;
  done: boolean;
  invoice: Invoice;
};

export type TodoItem = TodoGroup | InvoiceGroup;

function invoiceGroup(invoice: Invoice): InvoiceGroup {
  return {
    kind: "invoice",
    key: `invoice:${invoice.id}`,
    date: todayIso(invoice.createdAt),
    done: invoiceDone(invoice),
    invoice,
  };
}

const itemOrder = (a: TodoItem, b: TodoItem) =>
  Number(a.done) - Number(b.done) || compareText(a.date, b.date) || compareText(a.key, b.key);

export function todoItems(
  groups: readonly TodoGroup[],
  invoices: readonly Invoice[],
  kind: TodoKind | null,
): TodoItem[] {
  return [
    ...(kind === "invoices" ? [] : groups),
    ...(kind === "entries" ? [] : invoices.map((invoice) => invoiceGroup(invoice))),
  ].toSorted(itemOrder);
}

export function invoicesOf(invoices: readonly Invoice[], personId: UserId | null): Invoice[] {
  return personId === null
    ? [...invoices]
    : invoices.filter((invoice) => invoice.person.id === personId);
}

export function invoiceStats(invoices: readonly Invoice[]) {
  const unsettled = invoices.filter((invoice) => invoice.settledAt === null);
  return {
    unfiled: invoices.filter((invoice) => invoice.filedAt === null).length,
    unbooked: invoices.filter((invoice) => invoice.bookedAt === null).length,
    unsettled: unsettled.length,
    payOut: sumOf(unsettled.map((invoice) => ({ amount: invoiceAmount(invoice) }))),
  };
}

export function openInvoiceCount(invoices: readonly Invoice[]): number {
  return invoices.filter((invoice) => !invoiceDone(invoice)).length;
}

type EntryStats = {
  unfiled: number;
  unbooked: number;
  unsettled: number;
  owed: number;
  toPay: number;
};

export function withInvoiceStats(stats: EntryStats, invoices: readonly Invoice[]) {
  const more = invoiceStats(invoices);
  return {
    unfiled: stats.unfiled + more.unfiled,
    unbooked: stats.unbooked + more.unbooked,
    unsettled: stats.unsettled + more.unsettled,
    owed: stats.owed,
    toPay: stats.toPay,
    payOut: more.payOut,
  };
}

export function invoicePeople(invoices: readonly Invoice[]): Invoice["person"][] {
  return [...new Map(invoices.map((invoice) => [invoice.person.id, invoice.person])).values()];
}
