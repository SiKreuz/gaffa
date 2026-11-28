import type { AddressValue } from "./address.types";

type PostalParts = { street: string; postalCode: string; city: string };
type PostedParts = Record<"line" | "street" | "postalCode" | "city" | "lat" | "lon", string>;

const shortestQuery = 3;

export function addressLine({ street, postalCode, city }: PostalParts): string {
  const place = [postalCode, city].filter(Boolean).join(" ");
  return [street, place].filter(Boolean).join(", ");
}

export function postedAddress(address: AddressValue | null): PostedParts {
  return {
    line: address ? addressLine(address) : "",
    street: address?.street ?? "",
    postalCode: address?.postalCode ?? "",
    city: address?.city ?? "",
    lat: String(address?.lat ?? ""),
    lon: String(address?.lon ?? ""),
  };
}

export function addressOption(address: AddressValue): { label: string; detail: string } {
  const place = [address.postalCode, address.city].filter(Boolean).join(" ");
  const [label = "", ...rest] = [address.name, address.street, place].filter(Boolean);
  const detail = address.name === "" ? rest : [addressLine(address)];
  return { label, detail: [...detail, address.country].filter(Boolean).join(", ") };
}

export function addressKey(address: AddressValue): string {
  return [address.name, addressLine(address), address.lat, address.lon].join("|");
}

export function searchable(query: string): boolean {
  return query.trim().length >= shortestQuery;
}
