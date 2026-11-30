import { rateLimiter } from "#lib/server/rateLimit.js";

const minute = 60 * 1000;

export const registrationAllowed = rateLimiter({ limit: 20, windowMs: 60 * minute });

export const tokenRequestAllowed = rateLimiter({ limit: 60, windowMs: minute });

export function tooManyRequests(): Response {
  return Response.json({ error: "slow_down" }, { status: 429, headers: { "retry-after": "60" } });
}
