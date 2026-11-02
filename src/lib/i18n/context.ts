import { getIntlayerContext } from "svelte-intlayer";

import { formatter } from "#lib/format.js";
import type { Formatter } from "#lib/format.js";

import { toLocale } from "./locale";
import type { Locale } from "./locale";

export function useLocale(): { readonly current: Locale } {
  const intlayer = getIntlayerContext();
  return {
    get current() {
      return toLocale(intlayer?.locale);
    },
  };
}

/** @public used by the domain components translated in the layers above */
export function useFormat(): Formatter {
  const locale = useLocale();
  const current = () => formatter(locale.current);
  return {
    date: (isoDate) => current().date(isoDate),
    longDate: (isoDate) => current().longDate(isoDate),
    month: (isoDate) => current().month(isoDate),
    money: (value) => current().money(value),
    number: (value) => current().number(value),
    duration: (minutes) => current().duration(minutes),
    relativeDay: (isoDate, today) => current().relativeDay(isoDate, today),
  };
}
