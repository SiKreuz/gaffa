import type { BookingOption } from "./booking.types";
import { overlaps, sameDateOptions } from "./options";

export type DateHint = { options: number; confirmed: string | null };

export function dateHint(options: readonly BookingOption[], date: string): DateHint | null {
  const open = sameDateOptions(options, { id: "", date }).length;
  const confirmed =
    options.find((option) => option.status === "confirmed" && overlaps(option, { date }))?.title ??
    null;
  return open === 0 && confirmed === null ? null : { options: open, confirmed };
}
