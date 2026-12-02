import { afterEach, describe, expect, test } from "vitest";

import { loadJsPolyfills } from "./polyfills";

const natives = [
  [Map, "groupBy", Object.getOwnPropertyDescriptor(Map, "groupBy")],
  [Promise, "withResolvers", Object.getOwnPropertyDescriptor(Promise, "withResolvers")],
] as const;

describe("loadJsPolyfills", () => {
  afterEach(() => {
    for (const [owner, name, descriptor] of natives) {
      if (descriptor) {
        Object.defineProperty(owner, name, descriptor);
      }
    }
  });

  test("installs every API the browser lacks", async () => {
    for (const [owner, name] of natives) {
      Reflect.deleteProperty(owner, name);
    }

    await loadJsPolyfills();
    const installed = {
      groupBy: Object.fromEntries(Map.groupBy([1, 2, 3], (number) => number % 2)),
      withResolvers: typeof Promise.withResolvers<number>().resolve,
    };

    expect(installed).toStrictEqual({
      groupBy: { 0: [2], 1: [1, 3] },
      withResolvers: "function",
    });
  });
});
