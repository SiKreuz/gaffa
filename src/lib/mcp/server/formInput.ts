import type { z } from "zod";

import { parseForm } from "#lib/forms.js";
import { invalid } from "#lib/server/forms.js";

export type Outcome<T> = { ok: true; data: T } | { ok: false; error: string };

type Values = Record<string, unknown>;

function posted(value: unknown): string | undefined {
  if (value === undefined || value === null || value === false) {
    return undefined;
  }
  if (value === true) {
    return "on";
  }
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "number" ? String(value) : JSON.stringify(value);
}

export function toFormData(values: Values): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    const field = value instanceof File ? value : posted(value);
    if (field !== undefined) {
      form.set(key, field);
    }
  }
  return form;
}

export function merged(current: Values, changes: Values): Values {
  const defined = Object.entries(changes).filter(([, value]) => value !== undefined);
  return { ...current, ...Object.fromEntries(defined) };
}

export function formInput<S extends z.ZodType<Record<string, unknown>>>(
  schema: S,
  values: Values,
): Outcome<z.output<S>> {
  const result = parseForm(schema, toFormData(values));
  if (result.success) {
    return { ok: true, data: result.data };
  }
  const { errors } = invalid(result, undefined, "en");
  const fields = Object.entries(errors).map(([field, text]) => `${field}: ${text}`);
  return { ok: false, error: `Invalid input: ${fields.join("; ")}` };
}
