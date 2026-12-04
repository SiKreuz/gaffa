import type { AttachmentKind } from "#lib/enums.js";
import type { GigId, LedgerEntryId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { hashToken, newToken } from "#lib/server/db.js";

export type UploadTarget =
  | { kind: "receipt"; entryId: LedgerEntryId }
  | { kind: "gigFile"; gigId: GigId; fileKind: AttachmentKind }
  | { kind: "bandDocument"; title: string; fileKind: AttachmentKind };

export type TargetOf<K extends UploadTarget["kind"]> = Extract<UploadTarget, { kind: K }>;

export type Ticket = { userId: UserId; fileName: string; target: UploadTarget };

export const uploadLifetime = Temporal.Duration.from({ minutes: 15 });

const tickets = new Map<string, Ticket & { expiresAt: Temporal.Instant }>();

function isExpired(expiresAt: Temporal.Instant, at: Temporal.Instant): boolean {
  return Temporal.Instant.compare(expiresAt, at) < 0;
}

function forgetExpired(at: Temporal.Instant) {
  for (const [hash, { expiresAt }] of tickets) {
    if (isExpired(expiresAt, at)) {
      tickets.delete(hash);
    }
  }
}

export function issueTicket(ticket: Ticket, at = now()): string {
  forgetExpired(at);
  const token = newToken();
  tickets.set(hashToken(token), { ...ticket, expiresAt: at.add(uploadLifetime) });
  return token;
}

export function redeemTicket(token: string, at = now()): Ticket | undefined {
  const hash = hashToken(token);
  const found = tickets.get(hash);
  tickets.delete(hash);
  if (found === undefined || isExpired(found.expiresAt, at)) {
    return undefined;
  }
  const { expiresAt: _expiresAt, ...ticket } = found;
  return ticket;
}
