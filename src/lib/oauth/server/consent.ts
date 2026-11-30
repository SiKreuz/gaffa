import type { UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";

import { consentSchema } from "../oauth.types";
import type { Consent } from "../oauth.types";
import { redirectWith } from "./authorize";
import type { AuthorizeRequest } from "./authorize";
import { issueCode } from "./oauth.service";

const passedOn = [
  "response_type",
  "client_id",
  "redirect_uri",
  "code_challenge",
  "code_challenge_method",
  "state",
  "resource",
] as const;

export function stringFields(entries: Iterable<[string, FormDataEntryValue | string]>) {
  const fields: Record<string, string> = {};
  for (const [key, value] of entries) {
    if (typeof value === "string") {
      fields[key] = value;
    }
  }
  return fields;
}

export function toConsent(
  clientName: string,
  redirectUri: string,
  params: Record<string, string>,
): Consent {
  const fields = Object.fromEntries(
    passedOn.flatMap((key) => (params[key] === undefined ? [] : [[key, params[key]]])),
  );
  return consentSchema.parse({ clientName, redirectHost: new URL(redirectUri).host, fields });
}

export async function decide(
  db: Db,
  { request, userId }: { request: AuthorizeRequest; userId: UserId },
  origin: string,
): Promise<string> {
  const code = await issueCode(db, {
    clientId: request.clientId,
    userId,
    redirectUri: request.redirectUri,
    codeChallenge: request.codeChallenge,
  });
  return redirectWith(request.redirectUri, origin, { code, state: request.state });
}

export function denied(request: AuthorizeRequest, origin: string): string {
  return redirectWith(request.redirectUri, origin, {
    error: "access_denied",
    state: request.state,
  });
}
