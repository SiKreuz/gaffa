import { describe, expect, test } from "vitest";

import { maskWebhookUrl } from "./webhookUrl";

describe("maskWebhookUrl", () => {
  test("hides the token and keeps the webhook id", () => {
    const masked = maskWebhookUrl("https://discord.com/api/webhooks/1234567890/secret_TOKEN-1");

    expect(masked).toBe("https://discord.com/api/webhooks/1234567890/••••••••");
  });
});
