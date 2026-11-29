import { z } from "zod";

import type { IdSchema } from "./ids";

export type Created<Id extends string> = { id: Id; name: string; city: string };

export type QuickCreateResult<Id extends string> =
  | { ok: true; created: Created<Id> }
  | { ok: false; errors: Record<string, string> };

export type QuickCreate<Id extends string> = (
  fields: Record<string, string>,
) => Promise<QuickCreateResult<Id>>;

const successSchema = z.object({
  created: z.object({ id: z.unknown(), name: z.string(), city: z.string() }),
});
const failureSchema = z.object({ errors: z.record(z.string(), z.string()) });

type ActionOutcome = { type: string; data?: unknown };

export function quickCreateResult<S extends IdSchema>(
  result: ActionOutcome,
  idSchema: S,
): QuickCreateResult<z.output<S>> {
  if (result.type === "success") {
    const parsed = successSchema.safeParse(result.data);
    const id = idSchema.safeParse(parsed.data?.created.id);
    if (parsed.success && id.success) {
      return { ok: true, created: { ...parsed.data.created, id: id.data } };
    }
  }
  if (result.type === "failure") {
    const parsed = failureSchema.safeParse(result.data);
    if (parsed.success) {
      return { ok: false, errors: parsed.data.errors };
    }
  }
  return { ok: false, errors: {} };
}

export function withCreated<Entity extends { id: string }>(
  entities: readonly Entity[],
  created: readonly Entity[],
): Entity[] {
  return [...new Map([...entities, ...created].map((entity) => [entity.id, entity])).values()];
}

export function formError(
  errors: Record<string, string>,
  shown: readonly string[],
  fallback: string,
): string | undefined {
  const entries = Object.entries(errors);
  if (entries.length === 0) {
    return fallback;
  }
  return errors._ ?? entries.find(([key]) => !shown.includes(key))?.[1];
}
