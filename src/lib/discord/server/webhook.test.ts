import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test, vi } from "vitest";

import { discordMessageIdSchema } from "#lib/ids.js";

import { editWebhookMessage, postWebhook, postWebhookMessage } from "./webhook";
import type { WebhookFetch } from "./webhook";

const url = faker.internet.url();
const payload = { content: faker.lorem.sentence() };

function fakeFetch(...responses: (() => Response)[]) {
  return vi.fn<WebhookFetch>(() => {
    const next = responses.shift();
    return next ? Promise.resolve(next()) : Promise.reject(new Error("no more responses"));
  });
}

const noWait = () => Promise.resolve();

const limited = () => Response.json({ retry_after: 0 }, { status: 429 });

describe("postWebhook", () => {
  test("posts the payload as JSON and reports success", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 204 }));

    const sent = await postWebhook(url, payload, { fetch, wait: noWait });

    expect(sent).toBe(true);

    const init = fetch.mock.lastCall?.[1];

    expect(fetch).toHaveBeenCalledWith(url, init);
    expect(init).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("gives up when Discord asks to wait longer than two seconds", async () => {
    const fetch = fakeFetch(() => Response.json({ retry_after: 2.5 }, { status: 429 }));
    const wait = vi.fn<(ms: number) => Promise<void>>(noWait);

    const sent = await postWebhook(url, payload, { fetch, wait });

    expect(sent).toBe(false);
    expect(wait).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenNthCalledWith(2, url, expect.anything());
  });

  test("reports a post that times out as failed", async () => {
    const fetch = vi.fn<WebhookFetch>(() =>
      Promise.reject(new DOMException("The operation timed out.", "TimeoutError")),
    );
    vi.spyOn(console, "error").mockReturnValue();

    const sent = await postWebhook(url, payload, { fetch, wait: noWait });

    expect(sent).toBe(false);
  });

  test("retries once after the wait Discord asks for on 429", async () => {
    const fetch = fakeFetch(
      () => Response.json({ retry_after: 1.5 }, { status: 429 }),
      () => new Response(null, { status: 204 }),
    );
    const wait = vi.fn<(ms: number) => Promise<void>>(noWait);

    const sent = await postWebhook(url, payload, { fetch, wait });

    expect(sent).toBe(true);
    expect(wait).toHaveBeenCalledWith(1500);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("gives up after a second 429", async () => {
    const fetch = fakeFetch(limited, limited);

    const sent = await postWebhook(url, payload, { fetch, wait: noWait });

    expect(sent).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("reports a failed post", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 404 }));

    const sent = await postWebhook(url, payload, { fetch, wait: noWait });

    expect(sent).toBe(false);
  });

  test("reports a network error as a failed post", async () => {
    const fetch = vi.fn<WebhookFetch>(() => Promise.reject(new TypeError("fetch failed")));
    vi.spyOn(console, "error").mockReturnValue();

    const sent = await postWebhook(url, payload, { fetch, wait: noWait });

    expect(sent).toBe(false);
  });

  test("logs a failed connection without the secret in the URL", async () => {
    const secretUrl = `https://discord.test/api/webhooks/1/${faker.string.alphanumeric(32)}`;
    const refused = Object.assign(new TypeError("Unable to connect"), {
      code: "ECONNREFUSED",
      path: secretUrl,
    });
    const fetch = vi.fn<WebhookFetch>(() => Promise.reject(refused));
    const log = vi.spyOn(console, "error").mockReturnValue();

    await postWebhook(secretUrl, payload, { fetch, wait: noWait });

    expect(log.mock.calls).toStrictEqual([
      ["Discord webhook failed", "discord.test", "TypeError ECONNREFUSED"],
    ]);
  });

  test("reports a malformed webhook URL as a failed post", async () => {
    const fetch = vi.fn<WebhookFetch>(() => Promise.reject(new TypeError("Invalid URL")));
    vi.spyOn(console, "error").mockReturnValue();

    const sent = await postWebhook("not a url", payload, { fetch, wait: noWait });

    expect(sent).toBe(false);
  });
});

describe("postWebhookMessage", () => {
  test("waits for the posted message and returns its id", async () => {
    const id = faker.string.numeric(19);
    const fetch = fakeFetch(() => Response.json({ id, channel_id: faker.string.numeric(19) }));

    const result = await postWebhookMessage(url, payload, { fetch, wait: noWait });

    expect(result).toStrictEqual({ ok: true, messageId: id });

    const init = fetch.mock.lastCall?.[1];

    expect(fetch).toHaveBeenCalledWith(`${url}?wait=true`, init);
    expect(init).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("retries once after a 429", async () => {
    const id = faker.string.numeric(19);
    const fetch = fakeFetch(limited, () => Response.json({ id }));

    const result = await postWebhookMessage(url, payload, { fetch, wait: noWait });

    expect(result).toStrictEqual({ ok: true, messageId: id });
  });

  test("reports when Discord rejects the post", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 400 }));

    const result = await postWebhookMessage(url, payload, { fetch, wait: noWait });

    expect(result).toStrictEqual({ ok: false });
  });

  test("reports a post without a message id as sent", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 204 }));

    const result = await postWebhookMessage(url, payload, { fetch, wait: noWait });

    expect(result).toStrictEqual({ ok: true, messageId: null });
  });
});

describe("editWebhookMessage", () => {
  const messageId = discordMessageIdSchema.parse(faker.string.numeric(19));

  test("patches the message with the payload", async () => {
    const fetch = fakeFetch(() => Response.json({ id: messageId }));

    const result = await editWebhookMessage(url, messageId, payload, { fetch, wait: noWait });

    expect(result).toBe("ok");

    const init = fetch.mock.lastCall?.[1];

    expect(fetch).toHaveBeenCalledWith(`${url}/messages/${messageId}`, init);
    expect(init).toMatchObject({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("reports a deleted message as gone", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 404 }));

    const result = await editWebhookMessage(url, messageId, payload, { fetch, wait: noWait });

    expect(result).toBe("gone");
  });

  test("retries once after a 429", async () => {
    const fetch = fakeFetch(limited, () => Response.json({ id: messageId }));

    const result = await editWebhookMessage(url, messageId, payload, { fetch, wait: noWait });

    expect(result).toBe("ok");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("reports any other rejection as failed", async () => {
    const fetch = fakeFetch(() => new Response(null, { status: 500 }));

    const result = await editWebhookMessage(url, messageId, payload, { fetch, wait: noWait });

    expect(result).toBe("failed");
  });

  test("reports a network error as failed", async () => {
    const fetch = vi.fn<WebhookFetch>(() => Promise.reject(new TypeError("fetch failed")));
    vi.spyOn(console, "error").mockReturnValue();

    const result = await editWebhookMessage(url, messageId, payload, { fetch, wait: noWait });

    expect(result).toBe("failed");
  });
});
