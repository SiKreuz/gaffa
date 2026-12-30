import { describe, expect } from "vitest";

import { test } from "#lib/server/routeTesting.js";
import { setDiscordWebhookUrl } from "#lib/settings/server/settings.service.js";

import { load } from "./+page.server";

const webhookUrl = "https://discord.com/api/webhooks/1234567890/secret_TOKEN-1";

describe("settings page", () => {
  test.for([
    ["admin", webhookUrl],
    ["booking", null],
    ["logistics", null],
    ["finance", null],
  ] as const)(
    "gives %s the Discord webhook %s",
    async ([role, expected], { db, visit, insertMember }) => {
      await setDiscordWebhookUrl(db, webhookUrl);
      const { id } = await insertMember(role);

      const visited = await visit({ route: "/settings", params: {}, as: id }, load);

      expect(visited).toMatchObject({ status: 200, result: { discordWebhookUrl: expected } });
    },
  );
});
