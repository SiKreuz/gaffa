import { defineEnvVars } from "@sveltejs/kit/env";

const withFallback = (fallback: string) => ({
  schema: (value: string | undefined) => (value === undefined || value === "" ? fallback : value),
});

export const variables = defineEnvVars({
  DATA_DIR: withFallback("data"),
  GEOCODER_URL: withFallback("https://nominatim.openstreetmap.org"),
  ROUTER_URL: withFallback("https://router.project-osrm.org"),
  GEOAPIFY_API_KEY: withFallback(""),
  ORIGIN: withFallback("http://localhost:5173"),
  OIDC_ISSUER: withFallback(""),
  OIDC_CLIENT_ID: withFallback(""),
  OIDC_CLIENT_SECRET: withFallback(""),
  ADMIN_SUBJECT: withFallback(""),
});
