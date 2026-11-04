import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

export type WebhookFetch = (url: string, init: RequestInit) => Promise<Response>;

export type WebhookClient = { fetch: WebhookFetch; wait: (ms: number) => Promise<unknown> };

export const webhookClient: WebhookClient = { fetch: (url, init) => fetch(url, init), wait: sleep };

const rateLimitSchema = z.object({ retry_after: z.number() });

const tooManyRequests = 429;

async function retryAfterMs(response: Response): Promise<number> {
  const parsed = rateLimitSchema.safeParse(await response.json().catch(() => null));
  return parsed.success ? parsed.data.retry_after * 1000 : 1000;
}

export async function postWebhook(
  url: string,
  payload: unknown,
  { fetch, wait }: WebhookClient,
): Promise<boolean> {
  const post = () =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  try {
    const first = await post();
    if (first.status !== tooManyRequests) {
      return first.ok;
    }
    await wait(await retryAfterMs(first));
    return (await post()).ok;
  } catch (error: unknown) {
    console.error("Discord webhook failed", error);
    return false;
  }
}
