import { clearCrewAnswers } from "#lib/gig/server/crewAnswers.service.js";
import { clearAnswers } from "#lib/gig/server/rsvp.service.js";
import { upcomingGigs } from "#lib/gig/server/upcomingGigs.service.js";
import { releaseGuest } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { endConnectionsOf } from "#lib/oauth/server/connection.service.js";
import { currentDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { releaseEngineer } from "#lib/tech/server/tech.service.js";
import { releasePassenger } from "#lib/travel/server/seat.service.js";

import { storedRoles } from "../roles";
import type { UserChangeInput } from "../user.schema";
import { hasAccount, hasMember, UserChangeRefusedError } from "./user.service";

function refuseSelf(actorId: UserId, id: UserId) {
  if (actorId === id) {
    throw new UserChangeRefusedError("ownAccount");
  }
}

async function releasePlaces(tx: Tx, gigIds: readonly GigId[], id: UserId) {
  await releaseGuest(tx, gigIds, id);
  await releasePassenger(tx, gigIds, id);
}

async function upcomingIds(tx: Tx, today: Temporal.PlainDate): Promise<GigId[]> {
  return (await upcomingGigs(tx, today)).map((gig) => gig.id);
}

function notPickedFor(gigs: Awaited<ReturnType<typeof upcomingGigs>>, id: UserId): GigId[] {
  return gigs.filter((gig) => !gig.engineerIds.includes(id)).map((gig) => gig.id);
}

async function remove(tx: Tx, id: UserId, today: Temporal.PlainDate) {
  const gigIds = await upcomingIds(tx, today);
  await clearAnswers(tx, gigIds, id);
  await clearCrewAnswers(tx, gigIds, id);
  await releasePlaces(tx, gigIds, id);
  await releaseEngineer(tx, gigIds, id);
  await tx.orm.User.where({ id }).deleteFirst();
}

export async function becomeCrew(tx: Tx, id: UserId, today: Temporal.PlainDate): Promise<void> {
  const gigs = await upcomingGigs(tx, today);
  await clearAnswers(
    tx,
    gigs.map((gig) => gig.id),
    id,
  );
  await releasePlaces(tx, notPickedFor(gigs, id), id);
  await tx.orm.User.where({ id }).updateFirst({ crew: true, roles: storedRoles([]) });
}

export function changeUser(
  db: Db,
  actorId: UserId,
  { id, crew, roles }: UserChangeInput,
  today = currentDay(),
): Promise<boolean> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    if (!crew && (await hasAccount(tx, id)) === false) {
      throw new UserChangeRefusedError("withoutAccount");
    }
    if (crew && (await hasMember(tx, id))) {
      await becomeCrew(tx, id, today);
      return true;
    }
    if (!crew) {
      await clearCrewAnswers(tx, notPickedFor(await upcomingGigs(tx, today), id), id);
    }
    const changed = { crew, roles: storedRoles(crew ? [] : roles) };
    return (await tx.orm.User.where({ id }).updateFirst(changed)) !== null;
  });
}

export function deleteUser(
  db: Db,
  actorId: UserId,
  id: UserId,
  today = currentDay(),
): Promise<void> {
  return transaction(db, async (tx) => {
    refuseSelf(actorId, id);
    if ((await hasAccount(tx, id)) === false) {
      throw new UserChangeRefusedError("withoutAccount");
    }
    await remove(tx, id, today);
    await tx.orm.Session.where({ userId: id }).deleteAll();
    await endConnectionsOf(tx, id);
  });
}

export async function removeCrewWithoutAccount(
  db: Db,
  id: UserId,
  today = currentDay(),
): Promise<void> {
  await transaction(db, async (tx) => {
    if ((await hasAccount(tx, id)) === false) {
      await remove(tx, id, today);
    }
  });
}
