import { z } from "zod";

import { pickedAddressSchema } from "./address.types";
import type { PickedAddress } from "./address.types";

export type AddressSearch = (query: string) => Promise<PickedAddress[] | "unavailable">;

const foundAddresses = z.array(pickedAddressSchema);

export function addressSearchAt(endpoint: string): AddressSearch {
  return async (query) => {
    try {
      const response = await fetch(`${endpoint}?${new URLSearchParams({ q: query })}`);
      const found = foundAddresses.safeParse(response.ok ? await response.json() : undefined);
      return found.success ? found.data : "unavailable";
    } catch {
      return "unavailable";
    }
  };
}
