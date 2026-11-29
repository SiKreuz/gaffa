import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { avatarSrc } from "./avatar";

describe("avatarSrc", () => {
  test("links the picture with its version", () => {
    const id = fakeId("user");

    const src = avatarSrc({ id, avatarVersion: 1_794_787_636_717 });

    expect(src).toBe(`/avatars/${id}?v=1794787636717`);
  });

  test("has no picture without a version", () => {
    const src = avatarSrc({ id: fakeId("user"), avatarVersion: null });

    expect(src).toBeNull();
  });
});
