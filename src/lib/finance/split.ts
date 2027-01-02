import type { RsvpAnswer } from "#lib/enums.js";
import type { GigId, UserId } from "#lib/ids.js";

export type SplitPerson = { id: UserId; units: number; mixed: number; fixed: number };

export type SplitRule = { cutPercent: number; minimum: number; engineerFirst?: boolean };

type SplitSettings = {
  bandCutPercent: number;
  engineerMinimum: number;
  engineerBeforeCut: boolean;
};

export function ruleOf(settings: SplitSettings): SplitRule {
  return {
    cutPercent: settings.bandCutPercent,
    minimum: settings.engineerMinimum,
    engineerFirst: settings.engineerBeforeCut,
  };
}

type SplitShare = { id: UserId; amount: number; atMinimum: boolean };

export type Split = {
  profit: number;
  cut: number;
  pool: number;
  shortfall: number;
  shares: SplitShare[];
};

type FormerMember = { id: UserId; name: string };

type GigEngineer = { id: UserId; share: number | null };

export type PlayedGig = {
  id: GigId;
  engineers: readonly GigEngineer[];
  played: readonly UserId[];
  former?: readonly FormerMember[];
};

const toCents = (euros: number) => Math.round(euros * 100);

const toEuros = (cents: number) => cents / 100;

const minimumOf = (person: SplitPerson, minimum: number) => person.mixed * minimum;

function proportional(rest: number, people: readonly SplitPerson[]): Map<UserId, number> {
  const units = people.reduce((sum, person) => sum + person.units, 0);
  return new Map(
    people.map((person) => [
      person.id,
      rest > 0 && units > 0 ? Math.floor((rest * person.units) / units) : 0,
    ]),
  );
}

function atMinimum(pool: number, people: readonly SplitPerson[], minimum: number): Set<UserId> {
  const fixed = new Set<UserId>();
  let grown = true;
  while (grown) {
    const free = people.filter((person) => !fixed.has(person.id));
    const reserved = people
      .filter((person) => fixed.has(person.id))
      .reduce((sum, person) => sum + minimumOf(person, minimum), 0);
    const shares = proportional(pool - reserved, free);
    const below = free.filter(
      (person) => person.mixed > 0 && (shares.get(person.id) ?? 0) < minimumOf(person, minimum),
    );
    for (const person of below) {
      fixed.add(person.id);
    }
    grown = below.length > 0;
  }
  return fixed;
}

export function mixedHere(person: SplitPerson): boolean {
  return person.mixed > 0 || person.fixed > 0;
}

function keptInBand(result: Split, people: readonly SplitPerson[]): Split {
  const engineers = new Set(
    people.filter((person) => mixedHere(person)).map((person) => person.id),
  );
  const kept = result.shares
    .filter((share) => !engineers.has(share.id))
    .reduce((sum, share) => sum + toCents(share.amount), 0);
  return {
    ...result,
    cut: toEuros(toCents(result.cut) + kept),
    pool: toEuros(toCents(result.pool) - kept),
    shares: result.shares.map((share) =>
      engineers.has(share.id) ? share : { ...share, amount: 0, atMinimum: false },
    ),
  };
}

export function split(
  profit: number,
  people: readonly SplitPerson[],
  rule: SplitRule,
  keep = false,
): Split {
  const result =
    rule.engineerFirst === true
      ? engineerFirst(profit, people, rule)
      : shared(profit, people, rule);
  return keep ? keptInBand(result, people) : result;
}

function engineerFirst(profit: number, people: readonly SplitPerson[], rule: SplitRule): Split {
  const engineers = new Set(
    people.filter((person) => mixedHere(person)).map((person) => person.id),
  );
  const offTop = shared(profit, people, { ...rule, cutPercent: 0 }).shares.filter((share) =>
    engineers.has(share.id),
  );
  const paidFirst = offTop.reduce((sum, share) => sum + toCents(share.amount), 0);
  const rest = shared(
    toEuros(toCents(profit) - paidFirst),
    people.filter((person) => !engineers.has(person.id)),
    rule,
  );
  const byId = new Map([...offTop, ...rest.shares].map((share) => [share.id, share]));
  const shares = people.flatMap((person) => byId.get(person.id) ?? []);
  const pool = toCents(profit) - toCents(rest.cut);
  const paid = shares.reduce((sum, share) => sum + toCents(share.amount), 0);
  return {
    profit: toEuros(toCents(profit)),
    cut: rest.cut,
    pool: toEuros(pool),
    shortfall: toEuros(Math.max(0, paid - pool)),
    shares,
  };
}

function shared(profit: number, people: readonly SplitPerson[], rule: SplitRule): Split {
  const profitCents = toCents(profit);
  const minimum = toCents(rule.minimum);
  const cut = Math.round((Math.max(profitCents, 0) * rule.cutPercent) / 100);
  const pool = profitCents - cut;
  const agreed = people.reduce((sum, person) => sum + toCents(person.fixed), 0);
  const atMin = atMinimum(pool - agreed, people, minimum);
  const free = people.filter((person) => !atMin.has(person.id));
  const reserved = people
    .filter((person) => atMin.has(person.id))
    .reduce((sum, person) => sum + minimumOf(person, minimum), 0);
  const rest = pool - agreed - reserved;
  const proportions = proportional(rest, free);
  const shares = people.map((person) => ({
    id: person.id,
    amount:
      toCents(person.fixed) +
      (atMin.has(person.id) ? minimumOf(person, minimum) : (proportions.get(person.id) ?? 0)),
    atMinimum: atMin.has(person.id),
  }));
  const paid = shares.reduce((sum, share) => sum + share.amount, 0);
  const leftover = Math.max(rest, 0) - [...proportions.values()].reduce((sum, a) => sum + a, 0);
  return {
    profit: toEuros(profitCents),
    cut: toEuros(cut + leftover),
    pool: toEuros(pool - leftover),
    shortfall: toEuros(Math.max(0, paid - pool)),
    shares: shares.map((share) => ({ ...share, amount: toEuros(share.amount) })),
  };
}

type PlayingGig = {
  id: GigId;
  rsvps: readonly { userId: UserId; answer: RsvpAnswer }[];
  tech: { soundEngineers: readonly { id: UserId }[]; houseEngineer: boolean };
  engineerShares: readonly { userId: UserId; amount: number }[];
};

export function engineersOf({ tech, engineerShares }: PlayingGig): GigEngineer[] {
  const shares = new Map(engineerShares.map(({ userId, amount }) => [userId, amount]));
  const engineers = tech.houseEngineer ? [] : tech.soundEngineers;
  return engineers.map(({ id }) => ({ id, share: shares.get(id) ?? null }));
}

export function playedGig(
  gig: PlayingGig,
  members: readonly { id: UserId }[],
  confirmed = true,
  former: readonly FormerMember[] = [],
): PlayedGig {
  const { id, rsvps } = gig;
  const engineers = engineersOf(gig);
  if (!confirmed) {
    return { id, engineers, played: [], former: [...former] };
  }
  const yes = rsvps
    .filter((rsvp) => rsvp.answer === "yes" && members.some((member) => member.id === rsvp.userId))
    .map((rsvp) => rsvp.userId);
  const band = [...new Set([...yes, ...former.map((person) => person.id)])];
  return {
    id,
    engineers,
    played: [...new Set([...band, ...engineers.map((engineer) => engineer.id)])],
    former: [...former],
  };
}

export function shareUnits(gigs: readonly PlayedGig[]): SplitPerson[] {
  const people = new Map<UserId, SplitPerson>();
  for (const gig of gigs) {
    for (const id of new Set(gig.played)) {
      const person = people.get(id) ?? { id, units: 0, mixed: 0, fixed: 0 };
      const engineer = gig.engineers.find((candidate) => candidate.id === id);
      const agreed = engineer?.share ?? null;
      people.set(id, {
        id,
        units: person.units + (agreed === null ? 1 : 0),
        mixed: person.mixed + (engineer !== undefined && agreed === null ? 1 : 0),
        fixed: person.fixed + (agreed ?? 0),
      });
    }
  }
  return [...people.values()];
}

export function engineerPlayed(gigs: readonly PlayedGig[]): boolean {
  return gigs.some((gig) => gig.engineers.some((engineer) => gig.played.includes(engineer.id)));
}

export function candidates(gig: PlayedGig, members: readonly UserId[]): UserId[] {
  const others = [...(gig.former ?? []), ...gig.engineers].map((person) => person.id);
  return [...new Set([...members, ...others])];
}

export function namedPeople<Person extends { id: UserId; name: string }>(
  people: readonly Person[],
  gigs: readonly PlayedGig[],
): (Person | FormerMember)[] {
  const named = new Map<UserId, Person | FormerMember>(people.map((person) => [person.id, person]));
  for (const person of gigs.flatMap((gig) => gig.former ?? [])) {
    if (!named.has(person.id)) {
      named.set(person.id, person);
    }
  }
  return [...named.values()];
}

type Toggle = { gigId: GigId; userId: UserId; on: boolean };

export function togglePlayer<Gig extends PlayedGig>(
  gigs: readonly Gig[],
  { gigId, userId, on }: Toggle,
  members: readonly UserId[],
): Gig[] {
  return gigs.map((gig) => {
    if (gig.id !== gigId) {
      return gig;
    }
    const chosen = new Set(gig.played);
    if (on) {
      chosen.add(userId);
    } else {
      chosen.delete(userId);
    }
    return { ...gig, played: candidates(gig, members).filter((id) => chosen.has(id)) };
  });
}

export type PreviewLine = SplitPerson & { amount: number; atMinimum: boolean };

export function splitPreview(
  profit: number,
  gigs: readonly PlayedGig[],
  rule: SplitRule,
  keep = false,
): Split & { lines: PreviewLine[] } {
  const units = shareUnits(gigs);
  const result = split(profit, units, rule, keep);
  const amounts = new Map(result.shares.map((share) => [share.id, share]));
  return {
    ...result,
    lines: units.map((person) => ({
      ...person,
      amount: amounts.get(person.id)?.amount ?? 0,
      atMinimum: amounts.get(person.id)?.atMinimum ?? false,
    })),
  };
}

export function equalShare(amounts: readonly number[]): number | null {
  const [first] = amounts;
  return first !== undefined && amounts.every((amount) => amount === first) ? first : null;
}

type Settled = { bandCut: number; shares: readonly { amount: number }[] };

export function settledShortfall({ bandCut, shares }: Settled, profit: number): number {
  const paid = shares.reduce((sum, share) => sum + toCents(share.amount), toCents(bandCut));
  return toEuros(Math.max(0, paid - toCents(profit)));
}
