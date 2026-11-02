import { describe, expect, test } from "vitest";

import { intlLocale, resolveLocale, toLocale } from "./locale";

describe("resolveLocale", () => {
  test.for([
    [{ cookie: "en", saved: "de", acceptLanguage: "de" }, "en"],
    [{ cookie: undefined, saved: "en", acceptLanguage: "de" }, "en"],
    [{ cookie: undefined, saved: null, acceptLanguage: "en-GB,en;q=0.9" }, "en"],
    [{ cookie: undefined, saved: null, acceptLanguage: "fr-FR,en;q=0.5" }, "de"],
    [{ cookie: undefined, saved: null, acceptLanguage: "de-AT,en;q=0.8" }, "de"],
    [{ cookie: undefined, saved: null, acceptLanguage: null }, "de"],
    [{ cookie: "xx", saved: null, acceptLanguage: "EN-us" }, "en"],
  ] as const)("resolves %o to %s", ([sources, expected]) => {
    expect(resolveLocale(sources)).toBe(expected);
  });
});

describe("intlLocale", () => {
  test.for([
    ["de", "de-DE"],
    ["en", "en-US"],
  ] as const)("maps %s to %s", ([locale, expected]) => {
    expect(intlLocale(locale)).toBe(expected);
  });
});

describe("toLocale", () => {
  test.for([
    ["en", "en"],
    ["de", "de"],
    ["fr", "de"],
    [undefined, "de"],
  ] as const)("reads %s as %s", ([value, expected]) => {
    expect(toLocale(value)).toBe(expected);
  });
});
