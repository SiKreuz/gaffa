import type { OAuthGrantId } from "#lib/ids.js";
import { protectedResourceUrl } from "#lib/oauth/metadata.js";
import { authenticateAccessToken } from "#lib/oauth/server/oauth.service.js";
import type { Db } from "#lib/server/db.js";
import { can } from "#lib/user/permissions.js";
import { getAuthUser } from "#lib/user/server/user.service.js";
import type { AuthUser } from "#lib/user/user.types.js";

export type McpCaller = { user: AuthUser; grantId: OAuthGrantId };

function unauthorized(origin: string, invalid: boolean): Response {
  const challenge = [
    `Bearer resource_metadata="${protectedResourceUrl(origin)}"`,
    ...(invalid ? ['error="invalid_token"'] : []),
  ].join(", ");
  return Response.json(
    { error: invalid ? "invalid_token" : "unauthorized" },
    { status: 401, headers: { "www-authenticate": challenge } },
  );
}

function forbidden(): Response {
  return Response.json({ error: "forbidden" }, { status: 403 });
}

function bearerToken(request: Request): string | undefined {
  const match = /^Bearer\s+(?<token>\S+)$/iu.exec(request.headers.get("authorization") ?? "");
  return match?.groups?.token;
}

export async function authenticateMcp(
  db: Db,
  request: Request,
  origin: string,
): Promise<McpCaller | Response> {
  const requestOrigin = request.headers.get("origin");
  if (requestOrigin !== null && requestOrigin !== origin) {
    return forbidden();
  }
  const token = bearerToken(request);
  if (token === undefined) {
    return unauthorized(origin, false);
  }
  const grant = await authenticateAccessToken(db, token);
  const user = grant ? await getAuthUser(db, grant.userId) : undefined;
  if (!grant || !user) {
    return unauthorized(origin, true);
  }
  return can(user.roles, "band") ? { user, grantId: grant.grantId } : forbidden();
}
