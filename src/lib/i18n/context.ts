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

export function useFormat(): Formatter {
  const locale = useLocale();
  const current = () => formatter(locale.current);
  return {
    dateTile: (isoDate) => current().dateTile(isoDate),
    shortDay: (isoDate) => current().shortDay(isoDate),
    date: (isoDate) => current().date(isoDate),
    longDate: (isoDate) => current().longDate(isoDate),
    month: (isoDate) => current().month(isoDate),
    monthName: (isoDate) => current().monthName(isoDate),
    dayRange: (start, end) => current().dayRange(start, end),
    money: (value) => current().money(value),
    amount: (value) => current().amount(value),
    signedAmount: (value) => current().signedAmount(value),
    number: (value) => current().number(value),
    duration: (minutes) => current().duration(minutes),
    list: (items) => current().list(items),
    fileSize: (bytes) => current().fileSize(bytes),
    dayMonth: (moment) => current().dayMonth(moment),
    dayMonthOf: (isoDate) => current().dayMonthOf(isoDate),
    dayMonthYear: (moment) => current().dayMonthYear(moment),
    relativeDay: (isoDate, today) => current().relativeDay(isoDate, today),
  };
}
