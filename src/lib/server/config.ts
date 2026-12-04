import {
  ADMIN_SUBJECT,
  DATA_DIR,
  GEOAPIFY_API_KEY,
  GEOCODER_URL,
  OIDC_CLIENT_ID,
  OIDC_CLIENT_SECRET,
  OIDC_ISSUER,
  ORIGIN,
  ROUTER_URL,
} from "$app/env/private";

import type { AddressSearchConfig } from "#lib/address/server/addressSearch.service.js";

export const config = {
  dataDir: DATA_DIR,
  geocoderUrl: GEOCODER_URL,
  routerUrl: ROUTER_URL,
  geoapifyApiKey: GEOAPIFY_API_KEY.trim(),
  origin: ORIGIN,
  oidcIssuer: OIDC_ISSUER,
  oidcClientId: OIDC_CLIENT_ID,
  oidcClientSecret: OIDC_CLIENT_SECRET,
  adminSubject: ADMIN_SUBJECT,
};

export function addressSearchConfig(fetch: AddressSearchConfig["fetch"]): AddressSearchConfig {
  return {
    apiKey: config.geoapifyApiKey,
    fetch,
  };
}
