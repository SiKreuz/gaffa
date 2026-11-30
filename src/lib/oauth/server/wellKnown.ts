import { config } from "#lib/server/config.js";

import { authorizationServerMetadata, protectedResourceMetadata } from "../metadata";

export function protectedResource(): Response {
  return Response.json(protectedResourceMetadata(config.origin));
}

export function authorizationServer(): Response {
  return Response.json(authorizationServerMetadata(config.origin));
}
