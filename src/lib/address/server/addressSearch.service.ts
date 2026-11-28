import { z } from "zod";

import type { Locale } from "#lib/i18n/locale.js";

import { addressLine } from "../address";
import { pickedAddressSchema } from "../address.types";
import type { PickedAddress } from "../address.types";

type Fetch = (input: URL, init?: RequestInit) => Promise<Response>;
export type AddressSearchConfig = { addressSearchUrl: string; fetch: Fetch };
export type AddressQuery = { query: string; lang: Locale; near?: { lat: number; lon: number } };

const properties = z.object({
  name: z.string().optional(),
  street: z.string().optional(),
  housenumber: z.string().optional(),
  postcode: z.string().optional(),
  city: z.string().optional(),
  locality: z.string().optional(),
  district: z.string().optional(),
  country: z.string().optional(),
  type: z.string().optional(),
});
type Properties = z.output<typeof properties>;
const point = z.tuple([z.number(), z.number()]);
const photonFeature = z.object({ geometry: z.object({ coordinates: point }), properties });
const photonResponse = z.object({ features: z.array(photonFeature) });

const headers = { "User-Agent": "Gaffa/1.0 (self-hosted gig planner)" };
const timeoutMs = 5000;
const limit = "8";

const places = new Set(["city", "district", "locality", "other"]);

function placeName({ name = "", type = "" }: Properties): string {
  return type === "street" || places.has(type) ? "" : name;
}

function streetLine(hit: Properties): string {
  const number = hit.housenumber?.split(" ")[0] ?? "";
  const street = hit.street ?? (number === "" ? "" : (hit.locality ?? hit.district ?? ""));
  const line = [street, number].filter(Boolean).join(" ");
  return line === "" && hit.type === "street" ? (hit.name ?? "") : line;
}

function cityOf({ city, name = "", type = "" }: Properties): string {
  return city ?? (places.has(type) ? name : "");
}

function toAddress([lon, lat]: [number, number], hit: Properties): PickedAddress | undefined {
  const address = pickedAddressSchema.safeParse({
    name: placeName(hit),
    street: streetLine(hit),
    postalCode: hit.postcode ?? "",
    city: cityOf(hit),
    country: hit.country ?? "",
    lat,
    lon,
  });
  return address.success ? address.data : undefined;
}

function searchUrl(config: AddressSearchConfig, { query, lang, near }: AddressQuery): URL {
  const base = config.addressSearchUrl.endsWith("/")
    ? config.addressSearchUrl
    : `${config.addressSearchUrl}/`;
  const url = new URL("api", base);
  url.search = new URLSearchParams({ q: query, lang, limit }).toString();
  if (near) {
    url.searchParams.set("lat", String(near.lat));
    url.searchParams.set("lon", String(near.lon));
  }
  return url;
}

async function ask(config: AddressSearchConfig, url: URL): Promise<unknown> {
  try {
    const response = await config.fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    return response.ok ? await response.json() : undefined;
  } catch (error: unknown) {
    console.warn("Address search failed", error);
    return undefined;
  }
}

export async function searchAddresses(
  config: AddressSearchConfig,
  search: AddressQuery,
): Promise<PickedAddress[] | "unavailable"> {
  const body = photonResponse.safeParse(await ask(config, searchUrl(config, search)));
  if (!body.success) {
    return "unavailable";
  }
  const seen = new Set<string>();
  return body.data.features
    .flatMap(({ geometry, properties: hit }) => toAddress(geometry.coordinates, hit) ?? [])
    .filter((address) => {
      const line = addressLine(address);
      const key = `${address.name}|${line}`;
      const fresh = line !== "" && !seen.has(key);
      seen.add(key);
      return fresh;
    });
}
