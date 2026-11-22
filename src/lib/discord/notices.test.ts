import { describe, expect, test } from "vitest";

import { buildSettings } from "#lib/testing/fixtures.js";

import { announcesChange, enabledNotices } from "./notices";
import type { NoticeStatus } from "./notices";

describe("enabledNotices", () => {
  test.for<[string, [boolean, boolean, boolean], NoticeStatus[]]>([
    ["all", [true, true, true], ["confirmed", "declined", "cancelled"]],
    ["confirmations and cancellations", [true, false, true], ["confirmed", "cancelled"]],
    ["only declines", [false, true, false], ["declined"]],
    ["none", [false, false, false], []],
  ])("lists %s", ([, [confirmed, declined, cancelled], expected]) => {
    const settings = buildSettings({
      discordNoticeConfirmed: confirmed,
      discordNoticeDeclined: declined,
      discordNoticeCancelled: cancelled,
    });

    expect(enabledNotices(settings)).toStrictEqual(expected);
  });
});

describe("announcesChange", () => {
  test.for([
    { from: null, to: "confirmed", announced: true },
    { from: "pending", to: "confirmed", announced: true },
    { from: "pending", to: "declined", announced: true },
    { from: "confirmed", to: "cancelled", announced: true },
    { from: "requested", to: "confirmed", announced: true },
    { from: "requested", to: "declined", announced: false },
  ] as const)("announces a $from gig becoming $to: $announced", ({ from, to, announced }) => {
    expect(announcesChange(from, to)).toBe(announced);
  });
});
