import type { GigId, UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";

export async function clearCrewAnswers(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.CrewAnswer.where({ userId })
    .where((given) => given.gigId.in([...gigIds]))
    .deleteAll();
}

type Day = { date: string };

export async function askCrewAgainIfMoved(
  tx: Tx,
  gigId: GigId,
  before: Day,
  after: Day,
): Promise<void> {
  if (before.date !== after.date) {
    await tx.orm.CrewAnswer.where({ gigId }).deleteAll();
  }
}
