import type { Reader } from "#lib/server/db.js";

import { openCount } from "../todo";
import { openInvoiceCount } from "../todoInvoices";
import { listInvoices } from "./invoiceList.service";
import { listTodo } from "./todo.service";

export async function openTodoCount(db: Reader): Promise<number> {
  const open = { done: false } as const;
  const [entries, invoices] = await Promise.all([listTodo(db, open), listInvoices(db, open)]);
  return openCount(entries) + openInvoiceCount(invoices);
}
