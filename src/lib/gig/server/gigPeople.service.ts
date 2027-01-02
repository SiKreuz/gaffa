import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";
import { memberIds } from "#lib/user/server/user.service.js";

export async function gigPeople(
  tx: Tx,
  gigId: GigId,
  ids: readonly UserId[],
): Promise<Set<UserId>> {
  const [members, engineers] = await Promise.all([
    memberIds(tx, ids),
    tx.orm.GigEngineer.where({ gigId })
      .where((engineer) => engineer.userId.in([...ids]))
      .select("userId")
      .all(),
  ]);
  return new Set([...members, ...engineers.map((row) => userIdSchema.parse(row.userId))]);
}
