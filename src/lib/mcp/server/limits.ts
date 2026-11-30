import { rateLimiter } from "#lib/server/rateLimit.js";

export const mcpCallAllowed = rateLimiter({ limit: 120, windowMs: 60 * 1000 });

export function tooManyCalls(): Response {
  return Response.json(
    { error: "Too many requests. Wait a minute." },
    { status: 429, headers: { "retry-after": "60" } },
  );
}
