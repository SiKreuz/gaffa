import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import type { VenueId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { buildHomeInput, test } from "#lib/server/testing.js";
import {
  getVenueLocation,
  setVenueHomeRoutes,
  setVenueLocation,
} from "#lib/venue/server/venue.service.js";

import { updateHome } from "./settings.service";

async function venueWithDrives(db: Db, id: VenueId) {
  const lat = faker.location.latitude();
  const lon = faker.location.longitude();
  await setVenueLocation(db, id, lat, lon);
  await transaction(db, (tx) =>
    setVenueHomeRoutes(
      tx,
      { id, lat, lon },
      { fromHomeKm: 12.3, fromHomeMin: 15, toHomeKm: 12.8, toHomeMin: 16 },
    ),
  );
}

describe("venue drives and the home address", () => {
  test("forgets every venue's drives when the home address changes", async ({
    db,
    insertVenue,
  }) => {
    const input = buildHomeInput();
    await updateHome(db, input);
    const { id } = await insertVenue();
    await venueWithDrives(db, id);

    await updateHome(db, { ...input, homeAddress: buildHomeInput().homeAddress });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({
      fromHomeKm: null,
      fromHomeMin: null,
      toHomeKm: null,
      toHomeMin: null,
    });
  });

  test("keeps every venue's drives while the home address stays", async ({ db, insertVenue }) => {
    const input = buildHomeInput();
    await updateHome(db, input);
    const { id } = await insertVenue();
    await venueWithDrives(db, id);

    await updateHome(db, { ...input });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ fromHomeKm: 12.3, toHomeKm: 12.8 });
  });
});
