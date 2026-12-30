import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

import { discordMessageIdSchema } from "#lib/ids.js";
import type { DiscordMessageId } from "#lib/ids.js";
import { fetchFailure } from "#lib/server/fetchFailure.js";

export type WebhookFetch = (url: string, init: RequestInit) => Promise<Response>;

export type WebhookClient = { fetch: WebhookFetch; wait: (ms: number) => Promise<unknown> };

export type EditResult = "ok" | "gone" | "failed";

export type PostResult = { ok: true; messageId: DiscordMessageId | null } | { ok: false };

type WebhookRequest = { method: "POST" | "PATCH"; payload: unknown };

export const webhookClient: WebhookClient = { fetch: (url, init) => fetch(url, init), wait: sleep };

const rateLimitSchema = z.object({ retry_after: z.number() });

const postedMessageSchema = z.object({ id: discordMessageIdSchema });

const tooManyRequests = 429;

const timeoutMs = 5000;

const longestWaitMs = 2000;

const notFound = 404;

async function retryAfterMs(response: Response): Promise<number> {
  const parsed = rateLimitSchema.safeParse(await response.json().catch(() => null));
  return parsed.success ? parsed.data.retry_after * 1000 : 1000;
}

async function send(
  url: string,
  { method, payload }: WebhookRequest,
  { fetch, wait }: WebhookClient,
): Promise<Response | null> {
  const request = () =>
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
  try {
    const first = await request();
    if (first.status !== tooManyRequests) {
      return first;
    }
    const delay = await retryAfterMs(first);
    if (delay > longestWaitMs) {
      return first;
    }
    await wait(delay);
    return await request();
  } catch (error: unknown) {
    console.error("Discord webhook failed", URL.parse(url)?.host, fetchFailure(error));
    return null;
  }
}

export async function postWebhook(
  url: string,
  payload: unknown,
  client: WebhookClient,
): Promise<boolean> {
  const response = await send(url, { method: "POST", payload }, client);
  return response?.ok ?? false;
}

export async function postWebhookMessage(
  url: string,
  payload: unknown,
  client: WebhookClient,
): Promise<PostResult> {
  const response = await send(`${url}?wait=true`, { method: "POST", payload }, client);
  if (response === null || !response.ok) {
    return { ok: false };
  }
  const parsed = postedMessageSchema.safeParse(await response.json().catch(() => null));
  return { ok: true, messageId: parsed.success ? parsed.data.id : null };
}

export async function editWebhookMessage(
  url: string,
  messageId: DiscordMessageId,
  payload: unknown,
  client: WebhookClient,
): Promise<EditResult> {
  const response = await send(`${url}/messages/${messageId}`, { method: "PATCH", payload }, client);
  if (response === null) {
    return "failed";
  }
  if (response.ok) {
    return "ok";
  }
  return response.status === notFound ? "gone" : "failed";
}
