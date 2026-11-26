import { z } from "zod";

export const createdSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string(),
});

export type Created = z.output<typeof createdSchema>;

export type QuickCreateResult =
  | { ok: true; created: Created }
  | { ok: false; errors: Record<string, string> };

export type QuickCreate = (fields: Record<string, string>) => Promise<QuickCreateResult>;

const successSchema = z.object({ created: createdSchema });
const failureSchema = z.object({ errors: z.record(z.string(), z.string()) });

type ActionOutcome = { type: string; data?: unknown };

export function quickCreateResult(result: ActionOutcome): QuickCreateResult {
  if (result.type === "success") {
    const parsed = successSchema.safeParse(result.data);
    if (parsed.success) {
      return { ok: true, created: parsed.data.created };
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
