import type { Reader } from "#lib/server/db.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import type { BookingTask } from "../booking.types";
import { bookingTasks } from "../tasks";
import { listOptions } from "./booking.service";

export async function listBookingTasks(
  db: Reader,
  settings: TravelSettings,
  today: string,
): Promise<BookingTask[]> {
  return bookingTasks(await listOptions(db, settings, today), today);
}
