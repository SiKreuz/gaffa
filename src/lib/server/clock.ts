export function now(): Temporal.Instant {
  return Temporal.Now.instant().round({ smallestUnit: "millisecond", roundingMode: "trunc" });
}

export function toDate(instant: Temporal.Instant): Date {
  return new Date(instant.epochMilliseconds);
}

export function fromDate(date: Date): Temporal.Instant {
  return Temporal.Instant.fromEpochMilliseconds(date.getTime());
}

export function toNullableDate(instant: Temporal.Instant | null): Date | null {
  return instant === null ? null : toDate(instant);
}

const bandTimeZone = "Europe/Berlin";

export function yearStart(year: number): Temporal.Instant {
  return Temporal.PlainDate.from({ year, month: 1, day: 1 })
    .toZonedDateTime(bandTimeZone)
    .toInstant();
}

export function currentDay(at: Temporal.Instant = now()): Temporal.PlainDate {
  return at.toZonedDateTimeISO(bandTimeZone).toPlainDate();
}

export function currentTime(at: Temporal.Instant = now()): Temporal.PlainTime {
  return at.toZonedDateTimeISO(bandTimeZone).toPlainTime();
}

export function toDay(text: string): Temporal.PlainDate;
export function toDay(text: string | null): Temporal.PlainDate | null;
export function toDay(text: string | null): Temporal.PlainDate | null {
  return text === null ? null : Temporal.PlainDate.from(text);
}

export function dayText(day: Temporal.PlainDate): string;
export function dayText(day: Temporal.PlainDate | null): string | null;
export function dayText(day: Temporal.PlainDate | null): string | null {
  return day === null ? null : day.toString();
}

export function toTime(text: string): Temporal.PlainTime {
  return Temporal.PlainTime.from(text);
}

export function optionalTime(text: string): Temporal.PlainTime | null {
  return text === "" ? null : toTime(text);
}

export function timeText(time: Temporal.PlainTime | null): string {
  return time === null ? "" : time.toString({ smallestUnit: "minute" });
}
