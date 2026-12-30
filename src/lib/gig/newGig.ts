import { z } from "zod";

import { filledDates, newDateRow, requestStart } from "#lib/booking/booking.js";
import type { RequestDate } from "#lib/booking/booking.schema.js";
import { usedTerms } from "#lib/deal/deal.js";
import { requestTargets } from "#lib/enums.js";
import type { RequestTarget } from "#lib/enums.js";
import { festivalDays, isPastFestival } from "#lib/festival/festival.js";
import type { FestivalSummary } from "#lib/festival/festival.types.js";
import type { ValidationMessage } from "#lib/forms.js";
import type { UserId } from "#lib/ids.js";

import { defaultAnswerBy } from "./gig";
import { newGigStages, openFestivalDay } from "./newGig.schema";
import type { NewGigInput, NewGigStage } from "./newGig.schema";

export type Creator = { userId: UserId; today: string };

export function newGigQuery(params: URLSearchParams): { stage: NewGigStage; to: RequestTarget } {
  const stage = z.enum(newGigStages).safeParse(params.get("stage"));
  const to = z.enum(requestTargets).safeParse(params.get("with"));
  return { stage: stage.data ?? "pending", to: to.data ?? "venue" };
}

type Stage = Pick<NewGigInput, "stage" | "to" | "followUpWeeks" | "answerBy" | "tourId">;

export function stageColumns(gig: Stage, { userId, today }: Creator, until: string) {
  if (gig.stage === "requested") {
    return {
      status: gig.stage,
      answerBy: null,
      requestedById: userId,
      requestTo: gig.to,
      ...requestStart({ today, date: until, weeks: gig.followUpWeeks }),
    };
  }
  return { status: gig.stage, answerBy: gig.answerBy, tourId: gig.tourId };
}

type Deal = Pick<NewGigInput, "dealType" | "fee" | "doorPercent" | "rent">;

export function dealColumns(deal: Deal): Deal {
  const { dealType, fee, doorPercent, rent } = usedTerms({
    ...deal,
    costs: null,
    ticketPresale: null,
    ticketDoor: null,
    expectedAttendance: null,
  });
  return { dealType, fee, doorPercent, rent };
}

export type NewGigRefusal =
  | "pastDate"
  | "foreignContact"
  | "unknownVenue"
  | "unknownAct"
  | "unknownFestival"
  | "festivalOver"
  | "dayOutsideFestival"
  | "unknownTour"
  | "tourSettled"
  | "pastAnswerBy";

const foreignContact = {
  venue: "contactNotAtVenue",
  act: "contactNotWithAct",
  festival: "contactNotAtFestival",
} as const satisfies Record<RequestTarget, ValidationMessage>;

export function newGigErrors(refusal: NewGigRefusal, to: RequestTarget): Record<string, string> {
  const refused = {
    pastDate: { dates: "pastDate" },
    unknownVenue: { [to === "act" ? "dates" : "venueId"]: "venueGone" },
    unknownAct: { actId: "actGone" },
    unknownFestival: { festivalId: "festivalGone" },
    festivalOver: { festivalId: "festivalOver" },
    dayOutsideFestival: { dates: "dayOutsideFestival" },
    unknownTour: { tourId: "tourGone" },
    tourSettled: { tourId: "tourSettled" },
    pastAnswerBy: { answerBy: "pastDate" },
    foreignContact: { contactId: foreignContact[to] },
  } satisfies Record<NewGigRefusal, Record<string, ValidationMessage>>;
  return refused[refusal];
}

export function refusesPastDate(gig: Pick<NewGigInput, "stage" | "dates">, today: string): boolean {
  return gig.stage !== "confirmed" && gig.dates.some(({ date }) => date < today);
}

export function refusesAnswerBy({ answerBy }: Pick<NewGigInput, "answerBy">, today: string) {
  return answerBy !== null && answerBy < today;
}

export function announcesGig(gig: Pick<NewGigInput, "stage" | "dates">, today: string): boolean {
  return gig.stage !== "requested" && gig.dates.some(({ date }) => date >= today);
}

export function newGigHome(stage: NewGigStage): "/booking" | "/" {
  return stage === "requested" ? "/booking" : "/";
}

type Span = Pick<FestivalSummary, "startDate" | "endDate">;

export function festivalsFor<Festival extends Span>(
  stage: NewGigStage,
  festivals: readonly Festival[],
  today: string,
): Festival[] {
  return stage === "confirmed"
    ? [...festivals]
    : festivals.filter((festival) => !isPastFestival(festival, today));
}

type Draft = {
  stage: NewGigStage;
  to: RequestTarget;
  dates: readonly RequestDate[];
  days: readonly string[];
  festival: Span | undefined;
};

export function plannedDates({ to, dates, days, festival }: Omit<Draft, "stage">): string[] {
  if (to !== "festival") {
    return filledDates(dates)
      .map((row) => row.date)
      .toSorted();
  }
  const choices = festival ? festivalDays(festival) : [];
  return days.filter((day) => choices.includes(day)).toSorted();
}

export function mayBeAnnounced(draft: Omit<Draft, "stage">, today: string): boolean {
  const planned = plannedDates(draft);
  return planned.length === 0 || planned.some((date) => date >= today);
}

type AnswerByOf = {
  chosen: string | null;
  first: string;
  today: string;
  answerDays: number | null;
};

export function answerByFor({ chosen, first, today, answerDays }: AnswerByOf): string {
  if (chosen !== null && (first === "" || chosen <= first)) {
    return chosen;
  }
  return defaultAnswerBy(today, first, answerDays) ?? "";
}

export function newGigCount(draft: Draft): number {
  return openFestivalDay(draft) ? 1 : plannedDates(draft).length;
}

export function keptForStage(draft: Draft): { dates: RequestDate[]; days: string[] } {
  if (draft.stage !== "confirmed") {
    return { dates: [...draft.dates], days: [...draft.days] };
  }
  const [firstDay] = plannedDates({ ...draft, to: "festival" });
  return {
    dates: [filledDates(draft.dates)[0] ?? newDateRow()],
    days: firstDay === undefined ? [] : [firstDay],
  };
}
