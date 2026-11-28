import { vi } from "vitest";

import type { RoutingConfig } from "#lib/travel/server/routing.service.js";

type Outage = { service: "/search" | "/route"; answer: () => Promise<Response> };

export function fakeServices(
  places: Record<string, [number, number] | undefined>,
  outage?: Outage,
) {
  const calls: string[] = [];
  const fetch = vi.fn<RoutingConfig["fetch"]>((input) => {
    calls.push(input.pathname);
    if (outage && input.pathname.startsWith(outage.service)) {
      return outage.answer();
    }
    if (input.pathname === "/search") {
      const place = places[input.searchParams.get("q") ?? ""];
      const hits = place === undefined ? [] : [{ lat: String(place[0]), lon: String(place[1]) }];
      return Promise.resolve(Response.json(hits));
    }
    return Promise.resolve(Response.json({ routes: [{ distance: 123_456, duration: 5430 }] }));
  });
  const config: RoutingConfig = {
    geocoderUrl: "https://geo.test",
    routerUrl: "https://route.test",
    fetch,
  };
  return { config, calls, fetch };
}
