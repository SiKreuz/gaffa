import { z } from "zod";

export const locales = ["de", "en"] as const;

export const localeSchema = z.enum(locales);

export type Locale = z.output<typeof localeSchema>;

export const localeNames: Record<Locale, string> = { de: "Deutsch", en: "English" };

const defaultLocale: Locale = "de";

export const localeCookie = "locale";

export function toLocale(value: unknown): Locale {
  const parsed = localeSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultLocale;
}

type LocaleSources = {
  cookie: string | undefined;
  saved: Locale | null;
  acceptLanguage: string | null;
};

function firstLanguage(acceptLanguage: string | null): string | undefined {
  return acceptLanguage?.split(",")[0]?.split(";")[0]?.split("-")[0]?.trim().toLowerCase();
}

export function resolveLocale({ cookie, saved, acceptLanguage }: LocaleSources): Locale {
  const fromCookie = localeSchema.safeParse(cookie);
  if (fromCookie.success) {
    return fromCookie.data;
  }
  if (saved !== null) {
    return saved;
  }
  return firstLanguage(acceptLanguage) === "en" ? "en" : defaultLocale;
}

const intlLocales: Record<Locale, string> = { de: "de-DE", en: "en-US" };

export function intlLocale(locale: Locale): string {
  return intlLocales[locale];
}
