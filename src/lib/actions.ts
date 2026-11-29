import { deserialize } from "$app/forms";
import type { ActionResult } from "$app/forms";
import type { z } from "zod";

import type { IdSchema } from "./ids";
import { quickCreateResult } from "./quickCreate";
import type { QuickCreate } from "./quickCreate";

export async function postAction(
  action: string,
  body: FormData,
): Promise<ActionResult | { type: "error" }> {
  try {
    const response = await fetch(action, {
      method: "POST",
      body,
      headers: { "x-sveltekit-action": "true" },
    });
    const isAction = response.headers.get("content-type")?.startsWith("application/json") ?? false;
    return isAction ? deserialize(await response.text()) : { type: "error" };
  } catch {
    return { type: "error" };
  }
}

export function quickCreateAt<S extends IdSchema>(
  action: string,
  idSchema: S,
): QuickCreate<z.output<S>> {
  return async (fields) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      body.set(key, value);
    }
    return quickCreateResult(await postAction(action, body), idSchema);
  };
}
