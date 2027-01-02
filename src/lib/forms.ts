import { z } from "zod";

import type { IdSchema } from "./ids";
import type messagesContent from "./messages.content";

export type ValidationMessage = keyof (typeof messagesContent)["content"]["validation"];

export const validationMessage = (id: ValidationMessage): ValidationMessage => id;

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

const tooLong = validationMessage("tooLong");

export const text = (max: number) => z.string().trim().max(max, tooLong).default("");
export const maxLength = (field: ReturnType<typeof text>) => field.unwrap().maxLength ?? undefined;
export const required = (message: ValidationMessage, max = 200) =>
  z.string({ error: message }).trim().min(1, message).max(max, tooLong);
export const time = z
  .string()
  .trim()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/u, validationMessage("invalidTime"))
  .default("");
export const checkbox = z
  .string()
  .default("")
  .transform((value) => value !== "");
const plainDecimal = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/u;
const decimalOf = (value: string) =>
  plainDecimal.test(value) ? Number(value.replace(",", ".")) : Number.NaN;
const maxNumber = 1_000_000;
const maybeThousands = /^\+?[1-9]\d{0,2}[.,]\d{3}$/u;
const numberText = z.string().trim();
const numberFrom = (posted: typeof numberText) =>
  posted
    .default("")
    .transform((value) => (value === "" ? null : decimalOf(value)))
    .pipe(
      z
        .number({ error: validationMessage("invalidNumber") })
        .min(0, validationMessage("notNegative"))
        .max(maxNumber, validationMessage("numberTooLarge"))
        .nullable(),
    );
export const decimal = numberFrom(numberText);
export const number = numberFrom(
  numberText.refine(
    (value) => !maybeThousands.test(value),
    validationMessage("thousandsSeparator"),
  ),
);
export const hasAtMostCents = (euros: number) =>
  Math.abs(euros * 100 - Math.round(euros * 100)) < 1e-6;
export const money = number.pipe(
  z.number().refine(hasAtMostCents, validationMessage("atMostCents")).nullable(),
);
export const integer = number.pipe(z.number().int(validationMessage("wholeNumber")).nullable());
export const requiredDecimal = (fallback: number) =>
  decimal.transform((value) => value ?? fallback);
export const jsonList = <T extends z.ZodType>(item: T) =>
  z.string().default("[]").transform(parseJson).pipe(z.array(item));
export const oneOf = <K extends string>(values: readonly [K, ...K[]]) => z.enum(values);
export const optionalId = <S extends IdSchema>(schema: S) =>
  z
    .string()
    .default("")
    .transform((value) => (value === "" ? null : value))
    .pipe(schema.nullable());
const scheme = /^[a-z][a-z\d+.-]*:/iu;
const hostWithPort = /^[^/:]+:\d+(?:[/?#]|$)/u;
const hasScheme = (value: string) => scheme.test(value) && !hostWithPort.test(value);
const withScheme = (value: string) =>
  value === "" || hasScheme(value) ? value : `https://${value}`;
const httpUrl = z.httpUrl({ error: validationMessage("invalidLink") });
const linkText = z.string().trim().max(500, validationMessage("invalidLink")).transform(withScheme);

export const link = linkText.default("").pipe(z.union([z.literal(""), httpUrl]));
export const requiredLink = linkText.pipe(httpUrl);
const earliestDate = "1970-01-01";
const latestDate = "2100-12-31";
export const isoDate = z.iso
  .date({ error: validationMessage("dateRequired") })
  .refine(
    (date) => date >= earliestDate && date <= latestDate,
    validationMessage("dateOutOfRange"),
  );

type Schema = z.ZodType<Record<string, unknown>>;

export type FieldErrors = { errors: Record<string, string>; values: Record<string, string> };

export type FormFailure = FieldErrors & { section?: string };

export type FormResult<T> = { success: true; data: T } | ({ success: false } & FieldErrors);

export function failure(message: string, section?: string): FormFailure {
  const errors = { _: message };
  return section === undefined ? { errors, values: {} } : { section, errors, values: {} };
}

export function sectionErrors(
  form: Partial<FormFailure> | null | undefined,
  section: string,
): Record<string, string> {
  return form?.section === section ? (form.errors ?? {}) : {};
}

const formWideFailure = z.object({ errors: z.object({ _: z.string() }) });

export function failureMessage(data: unknown): string | null {
  const parsed = formWideFailure.safeParse(data);
  return parsed.success ? parsed.data.errors._ : null;
}

const fieldsFailure = z.object({ errors: z.record(z.string(), z.string()) });

export function fieldFailure(data: unknown, field: string): string | undefined {
  const parsed = fieldsFailure.safeParse(data);
  return parsed.success ? parsed.data.errors[field] : undefined;
}

export function parseForm<S extends Schema>(
  schema: S,
  formData: FormData,
): FormResult<z.output<S>> {
  const values: Record<string, string> = {};
  const posted: Record<string, FormDataEntryValue> = {};
  for (const [key, value] of formData) {
    posted[key] = value;
    if (typeof value === "string") {
      values[key] = value;
    }
  }
  const result = schema.safeParse(posted);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const [key] = issue.path;
    if (typeof key === "string" && !(key in errors)) {
      errors[key] = issue.message;
    }
  }
  return { success: false, errors, values };
}
export const optionalIsoDate = z
  .string()
  .trim()
  .default("")
  .transform((value) => (value === "" ? null : value))
  .pipe(isoDate.nullable());
