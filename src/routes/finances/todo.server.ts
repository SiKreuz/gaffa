import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";
import { z } from "zod";

import type { FinanceView } from "#lib/finance/finance.js";
import { checkInputSchema } from "#lib/finance/finance.schema.js";
import { setChecks } from "#lib/finance/server/check.service.js";
import { listTodo } from "#lib/finance/server/todo.service.js";
import { openCount } from "#lib/finance/todo.js";
import { yearOf } from "#lib/finance/year.js";
import { failure, parseForm } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import type { Reader } from "#lib/server/db.js";
import { message, signedInUser } from "#lib/server/forms.js";

function filterOf(url: URL, view: FinanceView) {
  const person = userIdSchema.safeParse(url.searchParams.get("person"));
  return {
    done: view === "todo" && z.literal("1").safeParse(url.searchParams.get("done")).success,
    person: person.success ? person.data : null,
  };
}

export async function loadTodo(db: Reader, url: URL, view: FinanceView, today: string) {
  const filter = filterOf(url, view);
  const entries = await listTodo(db, { done: filter.done, year: yearOf(today) });
  return { entries, open: openCount(entries), filter };
}

export async function setCheck({ request, locals }: RequestEvent) {
  const result = parseForm(checkInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, failure(message("invalidRequest"), "todo"));
  }
  await setChecks(getDb(), result.data, signedInUser(locals).id);
  return { section: "todo", success: true as const };
}
