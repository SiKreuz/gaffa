import { describe, expect, test } from "vitest";

import { buildSettings } from "#lib/testing/fixtures.js";

import { enabledNotices } from "./notices";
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
