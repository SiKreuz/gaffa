import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";
import { memberIds } from "#lib/user/server/user.service.js";

export async function gigPeople(
  tx: Tx,
  gigId: GigId,
  ids: readonly UserId[],
): Promise<Set<UserId>> {
  const [members, gig] = await Promise.all([
    memberIds(tx, ids),
    tx.orm.Gig.where({ id: gigId }).select("soundEngineerId").first(),
  ]);
  const engineer = userIdSchema.nullable().parse(gig?.soundEngineerId ?? null);
  return engineer !== null && ids.includes(engineer) ? members.add(engineer) : members;
}
