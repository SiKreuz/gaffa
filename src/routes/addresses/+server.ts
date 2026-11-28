import { error } from "@sveltejs/kit";

import { searchAddresses } from "#lib/address/server/addressSearch.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getHome } from "#lib/settings/server/settings.service.js";

import type { RequestHandler } from "./$types";

const shortest = 3;

export const GET: RequestHandler = async ({ url, locals, fetch }) => {
  const query = url.searchParams.get("q")?.trim() ?? "";
  if (query.length < shortest) {
    return Response.json([]);
  }
  const { homeLat, homeLon } = await getHome(getDb());
  const near = homeLat !== null && homeLon !== null ? { lat: homeLat, lon: homeLon } : undefined;
  const found = await searchAddresses(
    { addressSearchUrl: config.addressSearchUrl, fetch },
    { query, lang: locals.locale, near },
  );
  if (found === "unavailable") {
    error(503, "addressSearchUnavailable");
  }
  return Response.json(found);
};
