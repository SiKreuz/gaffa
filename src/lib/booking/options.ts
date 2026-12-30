import { z } from "zod";

import { daysUntil } from "#lib/format.js";
import { followUpState, lastDay } from "#lib/gig/status.js";
import type { Dated } from "#lib/gig/status.js";
import type { FestivalId, GigId } from "#lib/ids.js";
import { compareText } from "#lib/sort.js";

import { counterpart } from "./booking";
import type { BookingOption } from "./booking.types";

const bookingFilters = ["all", "requested", "pending", "due"] as const;
export type BookingFilter = (typeof bookingFilters)[number];

const bookingGroupings = ["date", "venue"] as const;
type BookingGrouping = (typeof bookingGroupings)[number];

export type BookingQuery = { filter: BookingFilter; grouping: BookingGrouping; closed: boolean };

const filterParam = z.enum(bookingFilters);
const groupingParam = z.enum(bookingGroupings);

export function parseBookingQuery(params: URLSearchParams): BookingQuery {
  const filter = filterParam.safeParse(params.get("filter"));
  const grouping = groupingParam.safeParse(params.get("group"));
  return {
    filter: filter.success ? filter.data : "all",
    grouping: grouping.success ? grouping.data : "date",
    closed: params.has("closed"),
  };
}

export function bookingSearch(query: BookingQuery): string {
  const params = new URLSearchParams();
  if (query.filter !== "all") {
    params.set("filter", query.filter);
  }
  if (query.grouping !== "date") {
    params.set("group", query.grouping);
  }
  if (query.closed) {
    params.set("closed", "1");
  }
  return params.size > 0 ? `?${params}` : "";
}

type FollowUpOfOption = Pick<BookingOption, "status" | "date" | "requestedAt" | "followUpOn">;

export function followUpDue(option: FollowUpOfOption, today: string): boolean {
  const state = followUpState(option, today);
  return state?.kind === "due" || (state?.kind === "stale" && option.followUpOn !== null);
}

const isOpen = (option: BookingOption) =>
  option.status === "requested" || option.status === "pending";

function matches(option: BookingOption, filter: BookingFilter, today: string): boolean {
  switch (filter) {
    case "all": {
      return true;
    }
    case "requested":
    case "pending": {
      return option.status === filter;
    }
    case "due": {
      return followUpDue(option, today);
    }
  }
}

function openOptions(options: readonly BookingOption[], today: string): BookingOption[] {
  return options.filter((option) => isOpen(option) && lastDay(option) >= today);
}

const spanKey = ({ date, openUntil }: BookingOption) =>
  openUntil === null ? date : `${date}..${openUntil}`;

export function overlaps(a: Dated, b: Dated): boolean {
  return a.date <= lastDay(b) && b.date <= lastDay(a);
}

const byDate = (a: BookingOption, b: BookingOption) =>
  a.date.localeCompare(b.date) || compareText(counterpart(a).name, counterpart(b).name);

export function datePassed(
  option: Pick<BookingOption, "status" | "date" | "openUntil">,
  today: string,
): boolean {
  return option.status === "requested" && lastDay(option) < today;
}

export function passedRequests(
  options: readonly BookingOption[],
  today: string,
  filter: BookingFilter,
): BookingOption[] {
  if (filter !== "all" && filter !== "requested") {
    return [];
  }
  return options.filter((option) => datePassed(option, today)).toSorted(byDate);
}

export function filterCounts(
  options: readonly BookingOption[],
  today: string,
): Record<BookingFilter, number> {
  const open = openOptions(options, today);
  const passed = passedRequests(options, today, "all").length;
  const count = (filter: BookingFilter) =>
    open.filter((option) => matches(option, filter, today)).length;
  return {
    all: count("all") + passed,
    requested: count("requested") + passed,
    pending: count("pending"),
    due: count("due"),
  };
}

export type BookingGroup = {
  key: string;
  title: string;
  date: string | null;
  until: string | null;
  venue: BookingOption["venue"];
  options: BookingOption[];
  confirmed: { id: GigId; title: string } | null;
};

function counterpartKey({ to, act, festival, venue, id }: BookingOption): string {
  if (to === "act") {
    return act ? `act:${act.id}` : `gig:${id}`;
  }
  if (to === "festival") {
    return festival ? `festival:${festival.id}` : `gig:${id}`;
  }
  return venue ? `venue:${venue.name}:${venue.city}` : `gig:${id}`;
}

function counterpartGroup([key, inGroup]: [string, BookingOption[]]): BookingGroup {
  const [first] = inGroup;
  return {
    key,
    title: first ? counterpart(first).name : "",
    date: null,
    until: null,
    venue: first?.to === "venue" ? first.venue : null,
    options: inGroup,
    confirmed: null,
  };
}

export function bookingOptions(
  options: readonly BookingOption[],
  today: string,
  { filter, grouping }: Pick<BookingQuery, "filter" | "grouping">,
): BookingGroup[] {
  const shown = openOptions(options, today)
    .filter((option) => matches(option, filter, today))
    .toSorted(byDate);
  if (grouping === "venue") {
    return [...Map.groupBy(shown, counterpartKey)]
      .map((group) => counterpartGroup(group))
      .toSorted((a, b) => compareText(a.title, b.title));
  }
  return [...Map.groupBy(shown, (option) => spanKey(option))].map(([key, onDate]) => {
    const [{ date, openUntil } = { date: key, openUntil: null }] = onDate;
    const span = { date, openUntil };
    const confirmed = options.find((gig) => gig.status === "confirmed" && overlaps(gig, span));
    return {
      key,
      title: date,
      date,
      until: openUntil,
      venue: null,
      options: onDate,
      confirmed: confirmed ? { id: confirmed.id, title: confirmed.title } : null,
    };
  });
}

export type ClosedRequests = { options: BookingOption[]; declined: number; withdrawn: number };

export function closedRequests(options: readonly BookingOption[]): ClosedRequests {
  const closed = options
    .filter(
      (option) =>
        option.status === "declined" && (option.requestedAt !== null || option.outcome !== null),
    )
    .toSorted((a, b) => b.date.localeCompare(a.date));
  const withdrawn = closed.filter((option) => option.outcome === "withdrawn").length;
  return { options: closed, declined: closed.length - withdrawn, withdrawn };
}

export function sameDateOptions(
  options: readonly BookingOption[],
  gig: Dated & { id?: GigId; festivalId?: FestivalId | null },
): BookingOption[] {
  const sameFestival = (option: BookingOption) =>
    gig.festivalId !== undefined &&
    gig.festivalId !== null &&
    option.festival?.id === gig.festivalId;
  return options.filter(
    (option) =>
      isOpen(option) && (overlaps(option, gig) || sameFestival(option)) && option.id !== gig.id,
  );
}

export function onOtherDays(option: Dated, gig: Dated): boolean {
  return option.date !== gig.date || lastDay(option) !== lastDay(gig);
}

export type OptionMoney = { kind: "fixed" | "door" | "estimate"; amount: number | null };

export function optionMoney(option: BookingOption): OptionMoney {
  if (option.status === "pending" && option.dealType === "fixedFee" && option.fee !== null) {
    return { kind: "fixed", amount: option.fee };
  }
  return { kind: option.dealType === "doorDeal" ? "door" : "estimate", amount: option.net };
}

export type TimeUntil = { unit: "running" | "day" | "week"; count: number };

export function timeUntil(date: string, today: string): TimeUntil {
  const days = daysUntil(date, today);
  if (days < 0) {
    return { unit: "running", count: 0 };
  }
  return days < 7 ? { unit: "day", count: days } : { unit: "week", count: Math.floor(days / 7) };
}

type Placed = Pick<BookingOption, "venue" | "title"> &
  Partial<Pick<BookingOption, "to" | "act" | "festival">>;

export function optionPlace({ to = "venue", act = null, festival, venue, title }: Placed): string {
  const asked = counterpart({ to, act, festival, venue, title });
  return [asked.name, venue?.city ?? ""].filter(Boolean).join(" · ");
}
