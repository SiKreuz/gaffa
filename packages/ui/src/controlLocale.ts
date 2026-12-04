import { createContext } from "svelte";

export type ControlLabels = {
  datePlaceholder: string;
  timePlaceholder: string;
  openCalendar: string;
  previousMonth: string;
  nextMonth: string;
  invalidDate: string;
  invalidTime: string;
  notBefore: (date: string) => string;
  notAfter: (date: string) => string;
};

export type ControlLocale = { readonly tag: string; readonly labels: ControlLabels };

const [getControlLocale, setControlLocale] = createContext<ControlLocale>();

export { getControlLocale, setControlLocale };
