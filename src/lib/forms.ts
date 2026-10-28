import { error } from "@sveltejs/kit";
import { z } from "zod";

import { keys } from "./labels";

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export const text = (max: number) => z.string().trim().max(max).default("");
export const required = (message: string, max = 200) =>
  z.string({ error: message }).trim().min(1, message).max(max);
export const time = z
  .string()
  .trim()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/u, "Ungültige Uhrzeit")
  .default("");
export const checkbox = z
  .string()
  .default("")
  .transform((value) => value !== "");
export const number = z
  .string()
  .default("")
  .transform((value) => value.trim())
  .transform((value) => (value === "" ? null : Number(value.replace(",", "."))))
  .pipe(z.number({ error: "Keine gültige Zahl" }).min(0, "Darf nicht negativ sein").nullable());
export const integer = number.pipe(z.number().int("Ganze Zahl angeben").nullable());
export const requiredNumber = (fallback: number) => number.transform((value) => value ?? fallback);
export const jsonList = <T extends z.ZodType>(item: T) =>
  z.string().default("[]").transform(parseJson).pipe(z.array(item));
export const oneOf = <K extends string>(labels: Record<K, string>) => z.enum(keys(labels));
export const optionalId = z
  .string()
  .default("")
  .transform((value) => (value === "" ? null : value));
export const isoDate = z.iso.date({ error: "Bitte ein Datum angeben" });

type Schema = z.ZodType<Record<string, unknown>>;

type FieldErrors = { errors: Record<string, string>; values: Record<string, string> };

export type FormFailure = FieldErrors & { section?: string };

export type FormResult<T> = { success: true; data: T } | ({ success: false } & FieldErrors);

export function invalid({ errors, values }: FieldErrors, section?: string): FormFailure {
  return section === undefined ? { errors, values } : { section, errors, values };
}

export function failure(message: string, section?: string): FormFailure {
  return invalid({ errors: { _: message }, values: {} }, section);
}

const idSchema = z.uuid();

export function postedId(formData: FormData, field = "id"): string {
  const result = idSchema.safeParse(formData.get(field));
  if (!result.success) error(400, "Ungültige Anfrage");
  return result.data;
}

export function sectionErrors(
  form: Partial<FormFailure> | null | undefined,
  section: string,
): Record<string, string> {
  return form?.section === section ? (form.errors ?? {}) : {};
}

export function parseForm<S extends Schema>(
  schema: S,
  formData: FormData,
): FormResult<z.output<S>> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const [key] = issue.path;
    if (typeof key === "string" && !(key in errors)) errors[key] = issue.message;
  }
  return { success: false, errors, values };
}
