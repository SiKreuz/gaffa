import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { answerOf, rosterGroups, rosterLines, rsvpRoster, rsvpSummary } from "./roster";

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
      [{ userId: faker.string.uuid(), answer: "yes", answeredBy: null }],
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
    const groups = rosterGroups([], [{ userId: faker.string.uuid(), answer: "yes" }]);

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
  test("counts yes answers and lists first names of who declined and who is open", () => {
    const yes = buildMember();
    const no = buildMember({ name: "Lea Marx" });
    const open = buildMember({ name: "Tom Weber" });
    const alsoOpen = buildMember({ name: "Jan van Berg" });

    const summary = rsvpSummary(
      [yes, no, open, alsoOpen],
      [
        { userId: yes.id, answer: "yes" },
        { userId: no.id, answer: "no" },
      ],
    );

    expect(summary).toStrictEqual({ yes: 1, total: 4, declined: ["Lea"], pending: ["Tom", "Jan"] });
  });

  test("lists nobody once everyone said yes", () => {
    const member = buildMember();

    const summary = rsvpSummary([member], [{ userId: member.id, answer: "yes" }]);

    expect(summary).toStrictEqual({ yes: 1, total: 1, declined: [], pending: [] });
  });

  test("ignores answers of people who are not members", () => {
    const summary = rsvpSummary([], [{ userId: faker.string.uuid(), answer: "yes" }]);

    expect(summary).toStrictEqual({ yes: 0, total: 0, declined: [], pending: [] });
  });
});
