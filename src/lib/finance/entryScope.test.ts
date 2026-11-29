import { describe, expect, test } from "vitest";

import { buildGigChoice, buildTour, onBand, onGig, onTour } from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { scopeFields, scopeIds } from "./entryScope";

describe("scopeIds", () => {
  test("books on the gig", () => {
    const gigId = fakeId("gig");

    expect(scopeIds({ scope: "gig", gigId })).toStrictEqual({ gigId });
  });

  test("books on the tour", () => {
    const tourId = fakeId("tour");

    expect(scopeIds({ scope: "tour", tourId })).toStrictEqual({ tourId });
  });

  test("books on the band with neither", () => {
    expect(scopeIds({ scope: "band" })).toStrictEqual({});
  });
});

describe("scopeFields", () => {
  test("posts the gig of an entry on a gig", () => {
    const gig = buildGigChoice();

    expect(scopeFields(onGig(gig))).toStrictEqual({ scope: "gig", gigId: gig.id, tourId: "" });
  });

  test("posts the tour of an entry on a tour", () => {
    const tour = buildTour();

    expect(scopeFields(onTour(tour))).toStrictEqual({ scope: "tour", gigId: "", tourId: tour.id });
  });

  test("posts only the scope of a band entry", () => {
    expect(scopeFields(onBand)).toStrictEqual({ scope: "band", gigId: "", tourId: "" });
  });
});
