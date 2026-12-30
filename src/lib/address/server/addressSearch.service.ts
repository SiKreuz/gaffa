import { z } from "zod";

import type { Locale } from "#lib/i18n/locale.js";
import { fetchFailure } from "#lib/server/fetchFailure.js";

import { addressLine } from "../address";
import { pickedAddressSchema } from "../address.types";
import type { PickedAddress } from "../address.types";

type Fetch = (input: URL, init?: RequestInit) => Promise<Response>;
export type AddressSearchConfig = { apiKey: string; fetch: Fetch };
export type AddressQuery = { query: string; lang: Locale; near?: { lat: number; lon: number } };

const hitSchema = z.object({
  name: z.string().optional(),
  street: z.string().optional(),
  housenumber: z.string().optional(),
  postcode: z.string().optional(),
  suburb: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  lat: z.number(),
  lon: z.number(),
  result_type: z.string().optional(),
});
type Hit = z.output<typeof hitSchema>;
const autocompleteResponse = z.object({ results: z.array(z.unknown()) });

const autocompleteUrl = "https://api.geoapify.com/v1/geocode/autocomplete";
const headers = { "User-Agent": "Gaffa/1.0 (self-hosted gig planner)" };
const timeoutMs = 5000;
const limit = "8";
const namedPlaces = new Set(["amenity", "building", "suburb", "district", "unknown"]);

function streetLine({ street, housenumber, suburb, district }: Hit): string {
  const streetName = street ?? (housenumber === undefined ? undefined : (suburb ?? district));
  return [streetName, housenumber].filter(Boolean).join(" ");
}

function toAddress(raw: unknown): PickedAddress | undefined {
  const parsed = hitSchema.safeParse(raw);
  if (!parsed.success) {
    return undefined;
  }
  const hit = parsed.data;
  const address = pickedAddressSchema.safeParse({
    name: namedPlaces.has(hit.result_type ?? "") ? (hit.name ?? "") : "",
    street: streetLine(hit),
    postalCode: hit.postcode ?? "",
    city: hit.city ?? (hit.result_type === "city" ? (hit.name ?? "") : ""),
    country: hit.country ?? "",
    lat: hit.lat,
    lon: hit.lon,
  });
  return address.success ? address.data : undefined;
}

function searchUrl(apiKey: string, { query, lang, near }: AddressQuery): URL {
  const url = new URL(autocompleteUrl);
  url.search = new URLSearchParams({ text: query, lang, limit, format: "json", apiKey }).toString();
  if (near) {
    url.searchParams.set("bias", `proximity:${near.lon},${near.lat}`);
  }
  return url;
}

async function ask(config: AddressSearchConfig, url: URL): Promise<unknown> {
  try {
    const response = await config.fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) {
      console.warn("Address search failed with status", response.status);
      return undefined;
    }
    return await response.json();
  } catch (error: unknown) {
    console.warn("Address search failed", fetchFailure(error));
    return undefined;
  }
}

function distinctAddresses(found: PickedAddress[]): PickedAddress[] {
  const seen = new Set<string>();
  return found.filter((address) => {
    const line = addressLine(address);
    const key = `${address.name}|${line}`;
    const fresh = line !== "" && !seen.has(key);
    seen.add(key);
    return fresh;
  });
}

export async function searchAddresses(
  config: AddressSearchConfig,
  search: AddressQuery,
): Promise<PickedAddress[] | "unavailable"> {
  if (config.apiKey === "") {
    console.warn("Address search needs GEOAPIFY_API_KEY");
    return "unavailable";
  }
  const body = autocompleteResponse.safeParse(await ask(config, searchUrl(config.apiKey, search)));
  if (!body.success) {
    return "unavailable";
  }
  return distinctAddresses(body.data.results.flatMap((hit) => toAddress(hit) ?? []));
}
