import type { CrewReply } from "#lib/gig/crewOffer.types.js";
import { byName } from "#lib/sort.js";
import type { Member } from "#lib/user/user.types.js";

import type { BacklineItemInput } from "./tech.schema";
import type { GigTech } from "./tech.types";

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unclear",
  note: "",
}));

export function soundEngineerOpen({
  soundEngineers,
  houseEngineer,
}: Pick<GigTech, "soundEngineers" | "houseEngineer">): boolean {
  return soundEngineers.length === 0 && !houseEngineer;
}

export function saidNo(replies: readonly CrewReply[], id: string): boolean {
  return replies.some((reply) => reply.id === id && reply.answer === "no");
}

const answerRank = { yes: 0, no: 2 } as const;

const rank = (answer: CrewReply["answer"] | undefined) => (answer ? answerRank[answer] : 1);

export function byAnswer<Person extends Pick<Member, "id">>(
  people: readonly Person[],
  replies: readonly CrewReply[],
): (Person & { answer?: CrewReply["answer"] })[] {
  const answers = new Map(replies.map(({ id, answer }) => [id, answer]));
  return people
    .map((person) => ({ ...person, answer: answers.get(person.id) }))
    .toSorted((a, b) => rank(a.answer) - rank(b.answer));
}

export function withSoundEngineers(
  people: readonly Member[],
  engineers: readonly Member[],
): Member[] {
  const missing = engineers.filter((engineer) => !people.some(({ id }) => id === engineer.id));
  return missing.length === 0 ? [...people] : [...people, ...missing].toSorted(byName);
}
