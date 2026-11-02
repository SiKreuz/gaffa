import { faker } from "@faker-js/faker";
import { describe, expect, test, vi } from "vitest";

import { postWebhook } from "./webhook";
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
    expect(fetch).toHaveBeenCalledWith(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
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
});
