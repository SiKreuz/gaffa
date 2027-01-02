import { answerAsCrew } from "#lib/gig/server/crewOffer.service.js";
import type { GigId, UserId } from "#lib/ids.js";

import { currentDay } from "./clock";
import type { Db } from "./db";

export const inDays = (days: number): string => currentDay().add({ days }).toString();

export async function sayAvailable(db: Db, gigId: GigId, userId: UserId): Promise<void> {
  const result = await answerAsCrew(db, { gigId, userId, answer: "yes" });
  if (result !== "answered") {
    throw new Error(`The answer was refused: ${result}`);
  }
}
