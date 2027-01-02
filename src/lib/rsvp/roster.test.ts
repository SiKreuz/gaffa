import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { answerOf, comingIds, rosterGroups, rosterLines, rsvpRoster, rsvpSummary } from "./roster";

describe("rsvpRoster", () => {
  test("lists every member with their answer, null when open", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const admin = faker.person.firstName();
    const rsvps = [
      { userId: no.id, answer: "no" as const, answeredBy: null },
      { userId: yes.id, answer: "yes" as const, answeredBy: admin },
    ];

    const roster = rsvpRoster([yes, no, open], rsvps);

    expect(roster).toStrictEqual([
      { ...yes, answer: "yes", answeredBy: admin },
      { ...no, answer: "no", answeredBy: null },
      { ...open, answer: null, answeredBy: null },
    ]);
  });

  test("ignores answers of people who are not members", () => {
    const member = buildMember();

    const roster = rsvpRoster(
      [member],
      [{ userId: fakeId("user"), answer: "yes", answeredBy: null }],
    );

    expect(roster).toStrictEqual([{ ...member, answer: null, answeredBy: null }]);
  });
});

describe("rosterGroups", () => {
  test("groups member names by answer in the order yes, no, open", () => {
    const [yes, alsoYes, no, open] = [buildMember(), buildMember(), buildMember(), buildMember()];
    const rsvps = [
      { userId: no.id, answer: "no" as const },
      { userId: yes.id, answer: "yes" as const },
      { userId: alsoYes.id, answer: "yes" as const },
    ];

    const groups = rosterGroups([yes, alsoYes, no, open], rsvps);

    expect(groups).toStrictEqual([
      { answer: "yes", names: [yes.name, alsoYes.name] },
      { answer: "no", names: [no.name] },
      { answer: null, names: [open.name] },
    ]);
  });

  test("leaves out empty groups", () => {
    const member = buildMember();

    const groups = rosterGroups([member], [{ userId: member.id, answer: "no" }]);

    expect(groups).toStrictEqual([{ answer: "no", names: [member.name] }]);
  });

  test("returns no groups without members", () => {
    const groups = rosterGroups([], [{ userId: fakeId("user"), answer: "yes" }]);

    expect(groups).toStrictEqual([]);
  });
});

describe("rosterLines", () => {
  test("prefixes each group with its icon and joins the names", () => {
    const [yes, alsoYes, open] = [buildMember(), buildMember(), buildMember()];

    const lines = rosterLines(
      [yes, alsoYes, open],
      [
        { userId: yes.id, answer: "yes" },
        { userId: alsoYes.id, answer: "yes" },
      ],
    );

    expect(lines).toStrictEqual([`✅ ${yes.name}, ${alsoYes.name}`, `❔ ${open.name}`]);
  });
});

describe("answerOf", () => {
  test("returns the member's answer, null when open", () => {
    const [me, other] = [buildMember(), buildMember()];
    const rsvps = [{ userId: me.id, answer: "no" as const }];

    const answers = [answerOf(rsvps, me.id), answerOf(rsvps, other.id)];

    expect(answers).toStrictEqual(["no", null]);
  });
});

describe("rsvpSummary", () => {
  test("counts yes answers out of all members", () => {
    const [yes, no, open, alsoOpen] = [buildMember(), buildMember(), buildMember(), buildMember()];

    const summary = rsvpSummary(
      [yes, no, open, alsoOpen],
      [
        { userId: yes.id, answer: "yes" },
        { userId: no.id, answer: "no" },
      ],
    );

    expect(summary).toStrictEqual({ yes: 1, total: 4 });
  });

  test("ignores answers of people who are not members", () => {
    const summary = rsvpSummary([], [{ userId: fakeId("user"), answer: "yes" }]);

    expect(summary).toStrictEqual({ yes: 0, total: 0 });
  });
});

describe("comingIds", () => {
  const [yes, no] = [fakeId("user"), fakeId("user")];
  const rsvps = [
    { userId: yes, answer: "yes" as const },
    { userId: no, answer: "no" as const },
  ];

  test("lists who said yes", () => {
    const coming = comingIds(rsvps, []);

    expect(coming).toStrictEqual([yes]);
  });

  test("adds the sound engineers, who never answer", () => {
    const engineers = [buildMember(), buildMember()];

    const coming = comingIds(rsvps, engineers);

    expect(coming).toStrictEqual([yes, ...engineers.map(({ id }) => id)]);
  });

  test("lists a sound engineer who also said yes once", () => {
    const coming = comingIds(rsvps, [buildMember({ id: yes })]);

    expect(coming).toStrictEqual([yes]);
  });
});
