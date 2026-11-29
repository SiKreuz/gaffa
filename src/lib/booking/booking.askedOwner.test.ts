import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { askedOwner } from "./booking";

describe("askedOwner", () => {
  const ids = {
    venueId: fakeId("venue"),
    actId: fakeId("act"),
    festivalId: fakeId("festival"),
  };

  test.for([
    { to: "venue", expected: { kind: "venue", id: ids.venueId } },
    { to: "act", expected: { kind: "act", id: ids.actId } },
    { to: "festival", expected: { kind: "festival", id: ids.festivalId } },
  ] as const)("names the picked $to as the owner", ({ to, expected }) => {
    const owner = askedOwner(to, ids);

    expect(owner).toStrictEqual(expected);
  });

  test.for(["venue", "act", "festival"] as const)("names no owner while no %s is picked", (to) => {
    const owner = askedOwner(to, { venueId: null, actId: null, festivalId: null });

    expect(owner).toBeNull();
  });
});
