import * as client from "openid-client";

export type OidcSettings = {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  fetch?: client.CustomFetch;
};

export type LoginChecks = { state: string; nonce: string; codeVerifier: string };

export class OidcUnavailableError extends Error {
  override name = "OidcUnavailableError";
}

const plainFetch: client.CustomFetch = (url, { body, ...options }) =>
  fetch(url, { ...options, body: body instanceof Uint8Array ? new Uint8Array(body) : body });

function reportingOutages(fetch: client.CustomFetch): client.CustomFetch {
  return async (url, options) => {
    let response: Response;
    try {
      response = await fetch(url, options);
    } catch (error) {
      throw new OidcUnavailableError("The OIDC provider cannot be reached", { cause: error });
    }
    if (response.status >= 500) {
      throw new OidcUnavailableError(`The OIDC provider answered with ${response.status}`);
    }
    return response;
  };
}

// The openid-client library wraps errors it doesn't know, so the outage arrives as the cause.
function outageOr(error: unknown): unknown {
  return error instanceof Error && error.cause instanceof OidcUnavailableError
    ? error.cause
    : error;
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

async function startLogin(config: client.Configuration, redirectUri: string) {
  const checks: LoginChecks = {
    state: client.randomState(),
    nonce: client.randomNonce(),
    codeVerifier: client.randomPKCECodeVerifier(),
  };
  const url = client.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: "openid profile email",
    state: checks.state,
    nonce: checks.nonce,
    code_challenge: await client.calculatePKCECodeChallenge(checks.codeVerifier),
    code_challenge_method: "S256",
  });
  return { url, checks };
}

export function createOidc({
  issuer,
  clientId,
  clientSecret,
  redirectUri,
  fetch = plainFetch,
}: OidcSettings) {
  let configuration: Promise<client.Configuration> | undefined;

  async function load() {
    try {
      return await client.discovery(new URL(issuer), clientId, clientSecret, undefined, {
        [client.customFetch]: reportingOutages(fetch),
        // oxlint-disable-next-line typescript/no-deprecated -- plain http only for a local Pocket ID
        execute: issuer.startsWith("http://") ? [client.allowInsecureRequests] : [],
      });
    } catch (error) {
      configuration = undefined;
      throw new OidcUnavailableError("The OIDC discovery failed", { cause: error });
    }
  }

  const discover = () => (configuration ??= load());

  return {
    async start() {
      return startLogin(await discover(), redirectUri);
    },

    async finish(url: URL, checks: LoginChecks) {
      const tokens = await client
        .authorizationCodeGrant(await discover(), url, {
          expectedState: checks.state,
          expectedNonce: checks.nonce,
          pkceCodeVerifier: checks.codeVerifier,
          idTokenExpected: true,
        })
        .catch((error: unknown) => {
          throw outageOr(error);
        });
      const claims = tokens.claims();
      if (!claims) {
        throw new Error("ID token missing");
      }
      const name = text(claims.display_name) || text(claims.name);
      return { sub: claims.sub, email: text(claims.email), name, picture: text(claims.picture) };
    },
  };
}

export type Oidc = ReturnType<typeof createOidc>;
