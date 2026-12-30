import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

import { buildGigBasics, buildGigDetail, buildVenue } from "#lib/testing/fixtures.js";
import type { Venue } from "#lib/venue/venue.types.js";

import { toDiscordMessage } from "./reminder";

const de = getIntlayer("discord", "de");

function embedOf(title: string, venue: Venue) {
  const basics = buildGigBasics({ title, date: "2026-11-14" });
  const [embed] = toDiscordMessage(buildGigDetail({ basics, venue }), {
    locale: "de",
    today: "2026-11-07",
    gigUrl: faker.internet.url(),
    members: [],
    test: false,
    color: 0,
  }).embeds;
  assert(embed);
  return embed;
}

describe("discord's limits", () => {
  test("cut the title to 256 characters", () => {
    const { title } = embedOf("a".repeat(200), buildVenue({ name: "b".repeat(200) }));

    expect(title).toHaveLength(256);
    expect(title.endsWith("b…")).toBe(true);
  });

  test("never cut an emoji in half", () => {
    const { title } = embedOf(
      "a".repeat(198),
      buildVenue({ name: `${"b".repeat(53)}🎸${"b".repeat(20)}` }),
    );

    expect(title.isWellFormed()).toBe(true);
    expect(title.endsWith("b…")).toBe(true);
  });

  test("drop the map link rather than cutting it", () => {
    const venue = buildVenue({ name: "ü".repeat(200) });

    const { fields } = embedOf("Gig", venue);
    const place = fields.find(({ name }) => name === de.venue);

    expect(place?.value).toBe(`${venue.name}, ${venue.address}, ${venue.city}`);
  });
});
