import type { Tx } from "#lib/server/db.js";
import { memberIds } from "#lib/user/server/user.service.js";

export async function gigPeople(
  tx: Tx,
  gigId: string,
  ids: readonly string[],
): Promise<Set<string>> {
  const [members, gig] = await Promise.all([
    memberIds(tx, ids),
    tx.orm.Gig.where({ id: gigId }).select("soundEngineerId").first(),
  ]);
  const engineer = gig?.soundEngineerId ?? null;
  return engineer !== null && ids.includes(engineer) ? members.add(engineer) : members;
}
