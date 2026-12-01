<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import {
    buildPerson,
    buildScopedEntry,
    buildTour,
    onBand,
    onGig,
    onTour,
  } from "#lib/testing/financeFixtures.js";

  import AllEntries from "./AllEntries.svelte";

  const de = getIntlayer("AllEntries", "de");
  const en = getIntlayer("AllEntries", "en");

  const [simon, mara] = [buildPerson({ name: "Simon" }), buildPerson({ name: "Mara" })];
  const herbst = buildTour({ name: "Herbsttour 2026" });

  const rent = buildScopedEntry({
    direction: "expense",
    category: "other",
    amount: 600,
    date: "2026-01-05",
    note: "Proberaum Jahresmiete",
    scope: onBand,
  });
  const shirts = buildScopedEntry({
    direction: "expense",
    category: "merch",
    amount: 420,
    date: "2026-03-12",
    note: "Merch-Nachdruck Shirts",
    scope: onBand,
  });
  const strings = buildScopedEntry({
    direction: "expense",
    category: "gear",
    amount: 64.9,
    date: "2026-09-20",
    note: "Saiten und Felle",
    heldBy: mara,
    createdById: mara.id,
    scope: onBand,
  });
  const bus = buildScopedEntry({
    direction: "expense",
    category: "travel",
    amount: 270,
    date: "2026-10-01",
    note: "Mietbus",
    heldBy: simon,
    createdById: simon.id,
    settledAt: new Date("2026-10-10T10:00:00Z"),
    scope: onTour(herbst),
  });
  const fee = buildScopedEntry({
    direction: "income",
    category: "fee",
    amount: 780,
    date: "2026-10-02",
    note: "Gage Dresden",
    scope: onGig(),
  });
  const entries = [fee, bus, strings, shirts, rent];

  const shown = (canvas: HTMLElement) =>
    within(within(canvas).getByRole("list", { name: de.title })).queryAllByRole("listitem");

  const { Story } = defineMeta({
    title: "Finance/AllEntries",
    component: AllEntries,
    args: { entries, access: "all", userId: simon.id, onedit: fn() },
  });
</script>

<Story
  name="Everything"
  play={async ({ canvasElement }) => {
    await expect(shown(canvasElement)).toHaveLength(5);
  }}
/>

<Story
  name="BandLevel"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.scope }), "band");
    await expect(shown(canvasElement)).toHaveLength(3);
    await expect(canvas.getByText("Proberaum Jahresmiete")).toBeVisible();
  }}
/>

<Story
  name="OpenOfOnePerson"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.state }), "open");
    await expect(shown(canvasElement)).toHaveLength(1);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.state }), "all");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.person }), simon.id);
    const [only] = shown(canvasElement);
    await expect(only).toHaveTextContent("Mietbus");
  }}
/>

<Story
  name="NothingMatches"
  args={{ entries: [rent] }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.scope }), "tour");
    await expect(canvas.getByText(de.noMatch)).toBeVisible();
  }}
/>

<Story
  name="Edits"
  play={async ({ canvas, userEvent, args }) => {
    const label = /^Sonstiges vom 05\.01\. bearbeiten$/u;
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: en.scope })).toBeVisible();
    await expect(canvas.getByRole("list", { name: en.title })).toBeVisible();
  }}
/>

<Story
  name="FiltersInOneRowOnASmallPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const filters = canvas
      .getAllByRole("combobox")
      .map((select) => Math.round(select.getBoundingClientRect().top));
    await expect(new Set(filters).size).toBe(1);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
