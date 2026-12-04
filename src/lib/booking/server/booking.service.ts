import type { GigStatus } from "#lib/enums.js";
import { byDateAndTitle, gigFigures } from "#lib/gig/gig.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import { datedText } from "#lib/gig/server/dated.js";
import { overviewRows } from "#lib/gig/server/gigOverview.service.js";
import type { FestivalId, GigId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";
import type { TravelSettings } from "#lib/travel/travel.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { BookingOption } from "../booking.types";
import { followUpDue, sameDateOptions } from "../options";
import { toBookingOption } from "./booking.mapper";

function listed({ basics, request }: GigDetail, today: string): boolean {
  switch (basics.status) {
    case "requested": {
      return true;
    }
    case "pending":
    case "confirmed": {
      return basics.date >= today;
    }
    case "declined": {
      return request !== null;
    }
    case "cancelled": {
      return false;
    }
  }
}

export async function listOptions(
  db: Reader,
  settings: TravelSettings,
  today: Temporal.PlainDate,
): Promise<BookingOption[]> {
  const [rows, members] = await Promise.all([overviewRows(db), listMembers(db)]);
  return rows
    .map(({ gig }) => gig)
    .filter((gig) => listed(gig, dayText(today)))
    .map((gig) => toBookingOption(gig, gigFigures(gig, settings), members))
    .toSorted(byDateAndTitle);
}

export async function countDueFollowUps(db: Reader, today: Temporal.PlainDate): Promise<number> {
  const requests = await db.orm.Gig.where({ status: "requested" })
    .select("status", "date", "openUntil", "requestedAt", "followUpOn")
    .all();
  const due = requests.filter((gig) =>
    followUpDue(
      {
        ...datedText(gig),
        status: gig.status,
        requestedAt: dayText(gig.requestedAt),
        followUpOn: dayText(gig.followUpOn),
      },
      dayText(today),
    ),
  );
  return due.length;
}

type OptionGig = {
  id: GigId;
  basics: {
    date: string;
    openUntil: string | null;
    festivalId: FestivalId | null;
    status: GigStatus;
  };
};

export async function listSameDateOptions(
  db: Reader,
  settings: TravelSettings,
  { id, basics: { date, openUntil, festivalId, status } }: OptionGig,
  today: Temporal.PlainDate,
): Promise<BookingOption[]> {
  if (status !== "requested" && status !== "pending") {
    return [];
  }
  const options = await listOptions(db, settings, today);
  return sameDateOptions(options, { id, date, openUntil, festivalId });
}
