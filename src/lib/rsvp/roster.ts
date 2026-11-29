import type { RsvpAnswer } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import type { Member } from "#lib/user/user.types.js";

export type RosterEntry = Member & { answer: RsvpAnswer | null; answeredBy: string | null };

export type MemberRsvp = { userId: UserId; answer: RsvpAnswer; answeredBy?: string | null };

export function rsvpRoster(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
): RosterEntry[] {
  const answers = new Map(rsvps.map((rsvp) => [rsvp.userId, rsvp]));
  return members.map((member) => {
    const rsvp = answers.get(member.id);
    return { ...member, answer: rsvp?.answer ?? null, answeredBy: rsvp?.answeredBy ?? null };
  });
}

export function answerOf(rsvps: readonly MemberRsvp[], userId: UserId): RsvpAnswer | null {
  return rsvps.find((rsvp) => rsvp.userId === userId)?.answer ?? null;
}

export type RosterGroup = { answer: RsvpAnswer | null; names: string[] };

export const rosterIcon = { yes: "✅", no: "❌", open: "❔" } as const;

const groupOrder = ["yes", "no", null] as const;

export function rosterGroups(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
): RosterGroup[] {
  const roster = rsvpRoster(members, rsvps);
  return groupOrder
    .map((answer) => ({
      answer,
      names: roster.filter((entry) => entry.answer === answer).map((entry) => entry.name),
    }))
    .filter(({ names }) => names.length > 0);
}

export function rosterLines(members: readonly Member[], rsvps: readonly MemberRsvp[]): string[] {
  return rosterGroups(members, rsvps).map(
    ({ answer, names }) => `${rosterIcon[answer ?? "open"]} ${names.join(", ")}`,
  );
}

export type RsvpSummary = { yes: number; total: number };

export function rsvpSummary(members: readonly Member[], rsvps: readonly MemberRsvp[]): RsvpSummary {
  const roster = rsvpRoster(members, rsvps);
  return { yes: roster.filter((entry) => entry.answer === "yes").length, total: roster.length };
}

export function comingIds(
  rsvps: readonly MemberRsvp[],
  soundEngineer: { id: UserId } | null,
): UserId[] {
  const yes = rsvps.filter((rsvp) => rsvp.answer === "yes").map((rsvp) => rsvp.userId);
  return soundEngineer === null || yes.includes(soundEngineer.id)
    ? yes
    : [...yes, soundEngineer.id];
}
