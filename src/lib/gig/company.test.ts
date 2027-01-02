import { describe, expect, test } from "vitest";

import { buildGigTech, buildMember } from "#lib/testing/fixtures.js";

import { gigCompany } from "./company";

describe("gigCompany", () => {
  const [anna, ben] = [buildMember({ name: "Anna" }), buildMember({ name: "Ben" })];
  const rsvps = [
    { userId: anna.id, answer: "yes" as const, answeredBy: null },
    { userId: ben.id, answer: "no" as const, answeredBy: null },
  ];

  test("counts who said yes among the members", () => {
    const company = gigCompany({ rsvps, tech: buildGigTech({ soundEngineers: [] }) }, [anna, ben]);

    expect(company).toStrictEqual({ coming: [anna.id], people: [anna, ben] });
  });

  test("brings the sound engineer along", () => {
    const engineer = buildMember({ name: "Toni" });

    const company = gigCompany({ rsvps, tech: buildGigTech({ soundEngineers: [engineer] }) }, [
      anna,
      ben,
    ]);

    expect(company).toStrictEqual({
      coming: [anna.id, engineer.id],
      people: [anna, ben, engineer],
    });
  });
});
