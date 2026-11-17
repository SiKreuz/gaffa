import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildGigAccommodation, buildGigDetail } from "#lib/testing/fixtures.js";
import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
import { buildChecklistFacts } from "#lib/testing/inputs.js";

import { checkDone, checklistFacts, derivedHint } from "./checks";

const placed = buildChecklistFacts({ hasAccommodation: true });

describe("accommodation check", () => {
  test("counts the members who said yes and have no sleeping spot", () => {
    const [guest, unplaced] = [faker.string.uuid(), faker.string.uuid()];
    const gig = buildGigDetail({
      accommodation: buildGigAccommodation({ spots: [buildLodging({ guestIds: [guest] })] }),
      rsvps: [
        { userId: guest, answer: "yes", answeredBy: null },
        { userId: unplaced, answer: "yes", answeredBy: null },
      ],
    });

    const facts = checklistFacts(gig, 0);

    expect(facts.unplacedCount).toBe(1);
  });

  test("stays open while someone has no spot", () => {
    expect(checkDone("accommodation", { ...placed, unplacedCount: 1 })).toBe(false);
  });

  test("explains that people still need a place", () => {
    expect(derivedHint("accommodation", { ...placed, unplacedCount: 2 })).toBe("peopleWithoutBed");
  });
});
