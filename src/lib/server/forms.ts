import { getRequestEvent } from "$app/server";
import { error, fail } from "@sveltejs/kit";
import { getIntlayer } from "intlayer";
import { z } from "zod";

import { parseForm } from "#lib/forms.js";
import type { FieldErrors, FormFailure } from "#lib/forms.js";
import type { Locale } from "#lib/i18n/locale.js";
import type messagesContent from "#lib/messages.content.js";

type Messages = (typeof messagesContent)["content"];

export type ErrorMessage = keyof Messages["errors"];

export type NotFoundSubject = keyof Messages["notFound"];

const requestLocale = (): Locale => getRequestEvent().locals.locale;

const messages = (locale: Locale) => getIntlayer("messages", locale);

const isKnown = <T extends object>(texts: T, id: string): id is Extract<keyof T, string> =>
  Object.hasOwn(texts, id);

export function message(id: ErrorMessage, locale = requestLocale()): string {
  return messages(locale).errors[id];
}

export function invalid(
  { errors, values }: FieldErrors,
  section?: string,
  locale = requestLocale(),
): FormFailure {
  const { validation } = messages(locale);
  const translated = Object.fromEntries(
    Object.entries(errors).map(([field, id]) => [
      field,
      isKnown(validation, id) ? validation[id] : validation.invalid,
    ]),
  );
  return section === undefined
    ? { errors: translated, values }
    : { section, errors: translated, values };
}

type SignedIn = NonNullable<App.Locals["user"]>;

export function signedInUser({ user }: Pick<App.Locals, "user">, locale?: Locale): SignedIn {
  if (!user) {
    error(401, message("notSignedIn", locale));
  }
  return user;
}

export function notFound(subject: NotFoundSubject, locale = requestLocale()): never {
  error(404, messages(locale).notFound[subject]);
}

const idSchema = z.uuid();

export function postedId(formData: FormData, field = "id", locale?: Locale): string {
  const result = idSchema.safeParse(formData.get(field));
  if (!result.success) {
    error(400, message("invalidRequest", locale));
  }
  return result.data;
}

type Schema = Parameters<typeof parseForm>[0];

export function sectionAction<S extends Schema>(
  section: string,
  schema: S,
  save: (id: string, data: z.output<S>) => Promise<boolean>,
  subject: NotFoundSubject = "gig",
) {
  return async ({ params, request }: { params: { id: string }; request: Request }) => {
    const result = parseForm(schema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, section));
    }
    if (!(await save(params.id, result.data))) {
      notFound(subject);
    }
    return { section, success: true as const };
  };
}
