import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { openBrandImage, readAppIcon, removeBrandImage, setBrandImage } from "./logo.service";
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

function squarePng(size: number): File {
  const bytes = new Uint8Array(64);
  bytes.set([...pngSignature, 0, 0, 0, 13, 73, 72, 68, 82]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, size);
  view.setUint32(20, size);
  return new File([bytes], "icon.png", { type: "image/png" });
}

function stored(root: string): Promise<string[]> {
  return Array.fromAsync(new Bun.Glob("*").scan(`${root}/branding`));
}

describe("logo service", () => {
  test("starts without a logo", async ({ db, root }) => {
    const branding = await getBranding(db);
    const logo = await openBrandImage(db, root, "logo");

    expect(branding.logoVersion).toBeNull();
    expect(logo).toBeUndefined();
  });

  test("stores the logo and serves it back with its format", async ({ db, root }) => {
    const file = svg();

    const result = await setBrandImage(db, root, "logo", file);
    const logo = await openBrandImage(db, root, "logo");

    expect(result).toStrictEqual({ ok: true });

    assert(logo);

    expect(logo.format).toBe("svg");
    expect(await logo.file.text()).toBe(await file.text());
  });

  test("gives every upload a new version for cache busting", async ({ db, root }) => {
    await setBrandImage(db, root, "logo", svg());
    const first = (await getBranding(db)).logoVersion;

    await setBrandImage(db, root, "logo", png());
    const second = (await getBranding(db)).logoVersion;

    expect(first).toBe(1);
    expect(second).toBe(2);
  });

  test("gives uploads at the same time different versions", async ({ db, root }) => {
    await getBranding(db);

    await Promise.all([
      setBrandImage(db, root, "logo", svg()),
      setBrandImage(db, root, "logo", png()),
    ]);

    const branding = await getBranding(db);

    expect(branding.logoVersion).toBe(2);
    expect(await stored(root)).toStrictEqual(["logo-2"]);
  });

  test("replaces an SVG with a PNG and keeps one file", async ({ db, root }) => {
    const file = png();
    await setBrandImage(db, root, "logo", svg());

    await setBrandImage(db, root, "logo", file);
    const logo = await openBrandImage(db, root, "logo");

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
    await setBrandImage(db, root, "logo", old);

    const result = await setBrandImage(db, root, "logo", file);
    const logo = await openBrandImage(db, root, "logo");

    expect(result).toStrictEqual({ ok: false, message: "logoUnreadable" });

    assert(logo);

    expect(await logo.file.text()).toBe(await old.text());
  });

  test("removes the logo and its file", async ({ db, root }) => {
    await setBrandImage(db, root, "logo", svg());

    await removeBrandImage(db, root, "logo");
    const logo = await openBrandImage(db, root, "logo");

    expect(logo).toBeUndefined();
    expect((await getBranding(db)).logoVersion).toBeNull();
    expect(await stored(root)).toStrictEqual([]);
  });

  test("keeps counting versions after a removal", async ({ db, root }) => {
    await setBrandImage(db, root, "logo", svg());
    await removeBrandImage(db, root, "logo");

    await setBrandImage(db, root, "logo", png());
    const branding = await getBranding(db);

    expect(branding.logoVersion).toBe(2);
  });

  test("removes nothing twice without failing", async ({ db, root }) => {
    await removeBrandImage(db, root, "logo");
    await removeBrandImage(db, root, "logo");

    const logo = await openBrandImage(db, root, "logo");

    expect(logo).toBeUndefined();
  });
});

describe("icon service", () => {
  test("stores a square PNG as the icon next to the logo", async ({ db, root }) => {
    const logo = svg();
    const icon = squarePng(512);
    await setBrandImage(db, root, "logo", logo);

    const result = await setBrandImage(db, root, "icon", icon);
    const storedIcon = await openBrandImage(db, root, "icon");
    const storedLogo = await openBrandImage(db, root, "logo");

    expect(result).toStrictEqual({ ok: true });

    assert(storedIcon);
    assert(storedLogo);

    expect(storedIcon.version).toBe(1);
    expect(await storedIcon.file.bytes()).toStrictEqual(await icon.bytes());
    expect(await storedLogo.file.text()).toBe(await logo.text());
    expect((await stored(root)).toSorted()).toStrictEqual(["icon-1", "logo-1"]);
  });

  test("shows the icon version in the branding", async ({ db, root }) => {
    await setBrandImage(db, root, "icon", squarePng(180));

    const branding = await getBranding(db);

    expect(branding.iconVersion).toBe(1);
    expect(branding.logoVersion).toBeNull();
  });

  test.for([
    ["an SVG", svg(), "iconUnreadable"],
    [
      "a text file named .png",
      new File(["hello"], "icon.png", { type: "image/png" }),
      "iconUnreadable",
    ],
    ["a too small PNG", squarePng(120), "iconTooSmall"],
  ] as const)("refuses %s with %s", async ([, file, message], { db, root }) => {
    const result = await setBrandImage(db, root, "icon", file);
    const icon = await openBrandImage(db, root, "icon");

    expect(result).toStrictEqual({ ok: false, message });
    expect(icon).toBeUndefined();
  });

  test("reads the app icon with its bytes and version", async ({ db, root }) => {
    const icon = squarePng(256);
    await setBrandImage(db, root, "icon", icon);

    const appIcon = await readAppIcon(db, root);

    expect(appIcon).toStrictEqual({ version: 1, png: await icon.bytes() });
  });

  test("reads no app icon before one is uploaded", async ({ db, root }) => {
    const appIcon = await readAppIcon(db, root);

    expect(appIcon).toBeUndefined();
  });

  test("removes the icon and keeps the logo", async ({ db, root }) => {
    await setBrandImage(db, root, "logo", svg());
    await setBrandImage(db, root, "icon", squarePng(180));

    await removeBrandImage(db, root, "icon");

    expect(await openBrandImage(db, root, "icon")).toBeUndefined();
    expect(await openBrandImage(db, root, "logo")).toBeDefined();
    expect(await stored(root)).toStrictEqual(["logo-1"]);
  });
});
