import { fail } from "@sveltejs/kit";
import { z } from "zod";

import { payoutInputSchema } from "#lib/finance/finance.schema.js";
import { paidSince } from "#lib/finance/payouts.js";
import { listPayouts, markPaid, markUnpaid } from "#lib/finance/server/payout.service.js";
import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, signedInUser } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

const refused = () => fail(400, failure(message("invalidRequest")));

export const load: PageServerLoad = async ({ url }) => {
  const allPaid = z.literal("all").safeParse(url.searchParams.get("paid")).success;
  const since = paidSince(new Date(), allPaid ? "all" : "recent");
  return { payouts: await listPayouts(getDb(), since), allPaid };
};

export const actions: Actions = {
  markPaid: async ({ request, locals }) => {
    const result = parseForm(payoutInputSchema, await request.formData());
    if (!result.success) {
      return refused();
    }
    await markPaid(getDb(), result.data.items, signedInUser(locals).id);
    return { success: true as const };
  },
  markUnpaid: async ({ request }) => {
    const result = parseForm(payoutInputSchema, await request.formData());
    if (!result.success) {
      return refused();
    }
    await markUnpaid(getDb(), result.data.items);
    return { success: true as const };
  },
};
