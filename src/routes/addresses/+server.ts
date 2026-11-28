import { searchable } from "#lib/address/address.js";
import { searchAddresses } from "#lib/address/server/addressSearch.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getHome } from "#lib/settings/server/settings.service.js";

import type { RequestHandler } from "./$types";

const longestQuery = 200;

export const GET: RequestHandler = async ({ url, locals, fetch }) => {
  const query = url.searchParams.get("q")?.trim().slice(0, longestQuery) ?? "";
  if (!searchable(query)) {
    return Response.json([]);
  }
  const { homeLat, homeLon } = await getHome(getDb());
  const near = homeLat !== null && homeLon !== null ? { lat: homeLat, lon: homeLon } : undefined;
  const found = await searchAddresses(
    { addressSearchUrl: config.addressSearchUrl, fetch },
    { query, lang: locals.locale, near },
  );
  if (found === "unavailable") {
    return new Response(null, { status: 503 });
  }
  return Response.json(found);
};
