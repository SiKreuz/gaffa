import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

import type { GigDetail } from "#lib/gig/gig.types.js";
import {
  buildGigAccommodation,
  buildGigDetail,
  buildGigTech,
  buildMember,
} from "#lib/testing/fixtures.js";
import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
import type { Member } from "#lib/user/user.types.js";

import { toDiscordMessage } from "./reminder";

const de = getIntlayer("discord", "de");

function fieldOf(gig: GigDetail, name: string, members: Member[] = []) {
  const [embed] = toDiscordMessage(gig, {
    locale: "de",
    today: gig.basics.date,
    gigUrl: faker.internet.url(),
    members,
    test: false,
    color: 0,
  }).embeds;
  assert(embed);
  return embed.fields.find((field) => field.name === name)?.value;
}

describe("sound engineers in the reminder", () => {
  test("names every sound engineer sleeping in a spot", () => {
    const [member, toni, mara] = [buildMember(), buildMember(), buildMember()];
    const spot = buildLodging({ guestIds: [member.id, toni.id, mara.id] });
    const gig = buildGigDetail({
      accommodation: buildGigAccommodation({ spots: [spot] }),
      tech: buildGigTech({ soundEngineers: [toni, mara] }),
    });

    const value = fieldOf(gig, de.accommodation, [member]);

    expect(value).toBe(`${spot.name} (${member.name}, ${toni.name}, ${mara.name})`);
  });

  test("names the picked sound engineers", () => {
    const [toni, mara] = [buildMember(), buildMember()];
    const gig = buildGigDetail({ tech: buildGigTech({ soundEngineers: [toni, mara] }) });

    expect(fieldOf(gig, de.soundEngineers)).toBe(`${toni.name}, ${mara.name}`);
  });

  test("says nothing about sound when the venue's engineer mixes", () => {
    const gig = buildGigDetail({ tech: buildGigTech({ houseEngineer: true }) });

    expect(fieldOf(gig, de.soundEngineers)).toBeUndefined();
  });
});
