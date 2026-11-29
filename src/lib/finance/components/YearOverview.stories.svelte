<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildYearBooks, exampleYear } from "#lib/testing/yearFixtures.js";

  import YearOverview from "./YearOverview.svelte";

  const de = getIntlayer("YearOverview", "de");
  const en = getIntlayer("YearOverview", "en");

  const cells = (canvas: HTMLElement, name: string) =>
    [
      ...within(within(canvas).getByRole("table"))
        .getByRole("row", { name: new RegExp(`^${name}`, "u") })
        .querySelectorAll("th, td"),
    ].map((cell) => cell.textContent.trim().replaceAll("\u00A0", " "));

  const figure = (canvas: HTMLElement, label: string) =>
    within(within(canvas).getByRole("group", { name: de.figures })).getByText(label)
      .nextElementSibling?.textContent;

  const { Story } = defineMeta({
    title: "Finance/YearOverview",
    component: YearOverview,
    args: { books: exampleYear(), previous: 2025, next: null },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    const total = String(de.total({ year: "2026" }));
    const gigs = String(de.tourGigs({ count: 3 }));
    await expect(
      canvas.getByRole("heading", { name: String(de.title({ year: "2026" })) }),
    ).toBeVisible();
    await expect(figure(canvasElement, de.income)).toMatch(/^3\.355,00\s€$/u);
    await expect(figure(canvasElement, de.costs)).toMatch(/^2\.191,60\s€$/u);
    await expect(figure(canvasElement, de.result)).toMatch(/^\+1\.163,40\s€$/u);
    await expect(canvas.getByText(String(de.estimatedPart({ amount: "412,00 €" })))).toBeVisible();
    await expect(cells(canvasElement, "Herbsttour 2026")).toStrictEqual([
      expect.stringMatching(new RegExp(`^Herbsttour 2026\\s*${gigs}, 02\\.\\D*04\\.10\\.$`, "u")),
      "1.820,00 €",
      "820,00 €",
      "+1.000,00 €",
    ]);
    await expect(cells(canvasElement, total)).toStrictEqual([
      total,
      "3.355,00 €",
      "2.191,60 €",
      "+1.163,40 €",
    ]);
  }}
/>

<Story
  name="Estimated rows"
  play={async ({ canvasElement }) => {
    const [place, income, costs, result] = cells(canvasElement, "Jugendhaus Funke");
    await expect(place).toMatch(new RegExp(`${de.estimated}`, "u"));
    await expect([income, costs, result]).toStrictEqual(["500,00 €", "88,00 €", "+412,00 €"]);
    await expect(cells(canvasElement, "Club Kabelsalat")[0]).not.toMatch(
      new RegExp(de.estimated, "u"),
    );
  }}
/>

<Story
  name="Band block"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("rowheader", { name: de.band })).toBeVisible();
    await expect(cells(canvasElement, "Saiten und Felle").slice(1, 3)).toStrictEqual([
      "",
      "64,90 €",
    ]);
    await expect(cells(canvasElement, de.bandTotal)).toStrictEqual([
      de.bandTotal,
      "",
      "1.084,90 €",
      "-1.084,90 €",
    ]);
  }}
/>

<Story
  name="Switcher and download"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.previous })).toHaveAttribute(
      "href",
      "/finances?view=year&year=2025",
    );
    await expect(canvas.getByRole("button", { name: de.next })).toBeDisabled();
    await expect(canvas.getByRole("link", { name: de.download })).toHaveAttribute(
      "href",
      "/finances/2026.csv",
    );
  }}
/>

<Story
  name="Empty year"
  args={{ books: buildYearBooks({ year: 2027 }), previous: 2026, next: null }}
  play={async ({ canvas, canvasElement }) => {
    await expect(figure(canvasElement, de.result)).toMatch(/^0,00\s€$/u);
    await expect(canvas.getByText(String(de.empty({ year: "2027" })))).toBeVisible();
    await expect(
      canvas.queryByText(new RegExp(String(de.estimatedPart({ amount: ".+" })), "u")),
    ).toBeNull();
    await expect(canvas.queryByText(de.estimated)).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: String(en.title({ year: "2026" })) }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.download })).toBeVisible();
  }}
/>
