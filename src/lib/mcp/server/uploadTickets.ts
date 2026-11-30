import type { AttachmentKind } from "#lib/enums.js";
import type { GigId, LedgerEntryId, UserId } from "#lib/ids.js";
import { hashToken, newToken } from "#lib/server/db.js";

export type UploadTarget =
  | { kind: "receipt"; entryId: LedgerEntryId }
  | { kind: "gigFile"; gigId: GigId; fileKind: AttachmentKind }
  | { kind: "bandDocument"; title: string; fileKind: AttachmentKind };

export type TargetOf<K extends UploadTarget["kind"]> = Extract<UploadTarget, { kind: K }>;

export type Ticket = { userId: UserId; fileName: string; target: UploadTarget };

export const uploadLifetimeMs = 15 * 60 * 1000;

const tickets = new Map<string, Ticket & { expiresAt: number }>();

function forgetExpired(now: number) {
  for (const [hash, { expiresAt }] of tickets) {
    if (expiresAt < now) {
      tickets.delete(hash);
    }
  }
}

export function issueTicket(ticket: Ticket, now = Date.now()): string {
  forgetExpired(now);
  const token = newToken();
  tickets.set(hashToken(token), { ...ticket, expiresAt: now + uploadLifetimeMs });
  return token;
}

export function redeemTicket(token: string, now = Date.now()): Ticket | undefined {
  const hash = hashToken(token);
  const found = tickets.get(hash);
  tickets.delete(hash);
  if (found === undefined || found.expiresAt < now) {
    return undefined;
  }
  const { expiresAt: _expiresAt, ...ticket } = found;
  return ticket;
}
