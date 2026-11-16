import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { openLogo, removeLogo, setLogo } from "./logo.service";
import { getBranding } from "./settings.service";

const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

const svg = () =>
  new File(
    [`<svg xmlns="http://www.w3.org/2000/svg"><title>${faker.music.artist()}</title></svg>`],
    "logo.svg",
    { type: "image/svg+xml" },
  );

const png = () =>
  new File([new Uint8Array(pngSignature), faker.string.alphanumeric(64)], "logo.png", {
    type: "image/png",
  });

function stored(root: string): Promise<string[]> {
  return Array.fromAsync(new Bun.Glob("*").scan(`${root}/branding`));
}

describe("logo service", () => {
  test("starts without a logo", async ({ db, root }) => {
    const branding = await getBranding(db);
    const logo = await openLogo(db, root);

    expect(branding.logoVersion).toBeNull();
    expect(logo).toBeUndefined();
  });

  test("stores the logo and serves it back with its format", async ({ db, root }) => {
    const file = svg();

    const result = await setLogo(db, root, file);
    const logo = await openLogo(db, root);

    expect(result).toStrictEqual({ ok: true });
    assert(logo);
    expect(logo.format).toBe("svg");
    expect(await logo.file.text()).toBe(await file.text());
  });

  test("gives every upload a new version for cache busting", async ({ db, root }) => {
    await setLogo(db, root, svg());
    const first = (await getBranding(db)).logoVersion;

    await setLogo(db, root, png());
    const second = (await getBranding(db)).logoVersion;

    expect(first).toBe(1);
    expect(second).toBe(2);
  });

  test("gives uploads at the same time different versions", async ({ db, root }) => {
    await getBranding(db);

    await Promise.all([setLogo(db, root, svg()), setLogo(db, root, png())]);

    const branding = await getBranding(db);

    expect(branding.logoVersion).toBe(2);
    expect(await stored(root)).toStrictEqual(["logo-2"]);
  });

  test("replaces an SVG with a PNG and keeps one file", async ({ db, root }) => {
    const file = png();
    await setLogo(db, root, svg());

    await setLogo(db, root, file);
    const logo = await openLogo(db, root);

    assert(logo);
    expect(logo.format).toBe("png");
    expect(await logo.file.text()).toBe(await file.text());
    expect(await stored(root)).toStrictEqual(["logo-2"]);
  });

  test.for([
    ["a text file named .png", new File(["hello"], "logo.png", { type: "image/png" })],
    ["a PNG named .svg", new File([new Uint8Array(pngSignature)], "logo.svg", { type: "" })],
  ] as const)("refuses %s and keeps the old logo", async ([, file], { db, root }) => {
    const old = svg();
    await setLogo(db, root, old);

    const result = await setLogo(db, root, file);
    const logo = await openLogo(db, root);

    expect(result).toStrictEqual({ ok: false, message: "logoUnreadable" });
    assert(logo);
    expect(await logo.file.text()).toBe(await old.text());
  });

  test("removes the logo and its file", async ({ db, root }) => {
    await setLogo(db, root, svg());

    await removeLogo(db, root);
    const logo = await openLogo(db, root);

    expect(logo).toBeUndefined();
    expect((await getBranding(db)).logoVersion).toBeNull();
    expect(await stored(root)).toStrictEqual([]);
  });

  test("keeps counting versions after a removal", async ({ db, root }) => {
    await setLogo(db, root, svg());
    await removeLogo(db, root);

    await setLogo(db, root, png());
    const branding = await getBranding(db);

    expect(branding.logoVersion).toBe(2);
  });

  test("removes nothing twice without failing", async ({ db, root }) => {
    await removeLogo(db, root);
    await removeLogo(db, root);

    const logo = await openLogo(db, root);

    expect(logo).toBeUndefined();
  });
});
