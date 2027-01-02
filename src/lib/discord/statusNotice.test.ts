import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

import type { GigDetail } from "#lib/gig/gig.types.js";
import {
  buildGigBasics,
  buildGigDetail,
  buildGigTech,
  buildMember,
  buildVenue,
} from "#lib/testing/fixtures.js";

import type { NoticeStatus } from "./notices";
import { toStatusNotice } from "./statusNotice";
import type { StatusNoticeOptions } from "./statusNotice";

const de = getIntlayer("discord", "de");
const en = getIntlayer("discord", "en");
const [lena, tim] = [buildMember(), buildMember()];
const date = "2026-12-12";

function decidedGig(status: NoticeStatus, overrides: Partial<GigDetail> = {}): GigDetail {
  return buildGigDetail({
    basics: buildGigBasics({ status, date }),
    venue: buildVenue(),
    rsvps: [{ userId: lena.id, answer: "yes", answeredBy: null }],
    ...overrides,
  });
}

function options(
  status: NoticeStatus,
  overrides: Partial<StatusNoticeOptions> = {},
): StatusNoticeOptions {
  return {
    status,
    locale: "de",
    gigUrl: faker.internet.url(),
    members: [lena, tim],
    actorName: faker.person.firstName(),
    ...overrides,
  };
}

function titleOf(gig: GigDetail): string {
  return `${gig.basics.title} · ${gig.venue?.name}`;
}

describe("toStatusNotice", () => {
  test("announces a confirmed gig", () => {
    const gig = decidedGig("confirmed");

    const message = toStatusNotice(gig, options("confirmed"));

    expect(message.content).toBe(
      `**${de.statusNotice.lead.confirmed}:** ${de.statusNotice.confirmed({ title: titleOf(gig) })}`,
    );
  });

  test("announces a declined gig", () => {
    const gig = decidedGig("declined");

    const message = toStatusNotice(gig, options("declined"));

    expect(message.content).toBe(
      `**${de.statusNotice.lead.declined}:** ${de.statusNotice.declined({ title: titleOf(gig) })}`,
    );
  });

  test("announces a cancelled gig with the date that is free again", () => {
    const gig = decidedGig("cancelled");

    const message = toStatusNotice(gig, options("cancelled"));

    expect(message.content).toBe(
      `**${de.statusNotice.lead.cancelled}:** ${de.statusNotice.cancelled({ title: titleOf(gig), date: "Sa. 12.12.2026" })}`,
    );
  });

  test("speaks English when the Discord language is English", () => {
    const gig = decidedGig("confirmed");

    const message = toStatusNotice(gig, options("confirmed", { locale: "en" }));

    expect(message.content).toBe(
      `**${en.statusNotice.lead.confirmed}:** ${en.statusNotice.confirmed({ title: titleOf(gig) })}`,
    );
  });

  test.for<NoticeStatus>(["confirmed", "declined", "cancelled"])(
    "never pings anyone for a %s gig",
    (status) => {
      const message = toStatusNotice(decidedGig(status), options(status));

      expect(message.allowed_mentions).toStrictEqual({ parse: [] });
      expect(message.content).not.toContain("@everyone");
    },
  );

  test.for<[NoticeStatus, number]>([
    ["confirmed", 3_908_957],
    ["declined", 8_422_542],
    ["cancelled", 15_548_997],
  ])("colours a %s notice", ([status, color]) => {
    const [embed] = toStatusNotice(decidedGig(status), options(status)).embeds;

    assert(embed);

    expect(embed.color).toBe(color);
  });

  test("names who confirmed the gig and links it", () => {
    const gig = decidedGig("confirmed");
    const settings = options("confirmed");

    const [embed] = toStatusNotice(gig, settings).embeds;

    assert(embed);

    expect(embed).toMatchObject({
      title: titleOf(gig),
      url: settings.gigUrl,
      description: `[${de.statusNotice.open}](${settings.gigUrl})`,
      footer: {
        text: `Gaffa · ${de.statusNotice.by({ status: de.gigStatus.confirmed, name: settings.actorName })}`,
      },
    });
  });

  test.for<[NoticeStatus, string[]]>([
    ["confirmed", [de.date, de.venue, de.whoIsIn]],
    ["declined", [de.date, de.venue, de.whoIsIn]],
    ["cancelled", [de.date, de.venue]],
  ])("shows the fields of a %s gig", ([status, names]) => {
    const [embed] = toStatusNotice(decidedGig(status), options(status)).embeds;

    assert(embed);

    expect(embed.fields.map((field) => field.name)).toStrictEqual(names);
  });

  test.for<[NoticeStatus, string | undefined]>([
    ["confirmed", `${lena.name}, ${tim.name}`],
    ["declined", undefined],
    ["cancelled", undefined],
  ])("names the picked sound engineers of a %s gig only when confirmed", ([status, names]) => {
    const gig = decidedGig(status, { tech: buildGigTech({ soundEngineers: [lena, tim] }) });

    const [embed] = toStatusNotice(gig, options(status)).embeds;

    assert(embed);

    const engineers = embed.fields.find(({ name }) => name === de.soundEngineers);

    expect(engineers?.value).toBe(names);
  });

  test("strikes through the date of a cancelled gig and links nothing to answer", () => {
    const [embed] = toStatusNotice(decidedGig("cancelled"), options("cancelled")).embeds;

    assert(embed);

    expect(embed.fields[0]?.value).toBe("~~Sa. 12.12.2026~~");
    expect(embed.description).toBeUndefined();
  });
});
