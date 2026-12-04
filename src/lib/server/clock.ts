export function now(): Temporal.Instant {
  return Temporal.Now.instant().round({ smallestUnit: "millisecond", roundingMode: "trunc" });
}

export function toDate(instant: Temporal.Instant): Date {
  return new Date(instant.epochMilliseconds);
}

export function toNullableDate(instant: Temporal.Instant | null): Date | null {
  return instant === null ? null : toDate(instant);
}

export function yearStart(year: number): Temporal.Instant {
  return Temporal.PlainDate.from({ year, month: 1, day: 1 }).toZonedDateTime("UTC").toInstant();
}
