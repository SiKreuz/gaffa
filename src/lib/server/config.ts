import {
  ADDRESS_SEARCH_URL,
  ADMIN_SUBJECT,
  DATA_DIR,
  GEOCODER_URL,
  OIDC_CLIENT_ID,
  OIDC_CLIENT_SECRET,
  OIDC_ISSUER,
  ORIGIN,
  ROUTER_URL,
} from "$app/env/private";

export const config = {
  dataDir: DATA_DIR,
  geocoderUrl: GEOCODER_URL,
  routerUrl: ROUTER_URL,
  addressSearchUrl: ADDRESS_SEARCH_URL,
  origin: ORIGIN,
  oidcIssuer: OIDC_ISSUER,
  oidcClientId: OIDC_CLIENT_ID,
  oidcClientSecret: OIDC_CLIENT_SECRET,
  adminSubject: ADMIN_SUBJECT,
};
