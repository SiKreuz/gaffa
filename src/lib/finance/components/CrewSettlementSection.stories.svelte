<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import type { CrewSplit } from "#lib/finance/crewSettlement.types.js";
  import { buildCrewSettlement } from "#lib/testing/crewFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import CrewSettlementSection from "./CrewSettlementSection.svelte";

  const de = getIntlayer("CrewSettlementSection", "de");
  const en = getIntlayer("CrewSettlementSection", "en");

  const comparison = {
    lines: [
      { key: "fee" as const, expected: 700, actual: 800, difference: 100 },
      { key: "travel" as const, expected: -150, actual: -200, difference: -50 },
    ],
    result: { expected: 550, actual: 600, difference: 50 },
  };
  const own = {
    amount: 108,
    units: 1,
    mixed: 1,
    minimum: null,
    fixed: null,
    othersFirst: false,
  };
  const preview = {
    kind: "preview" as const,
    profit: 600,
    bandCut: 60,
    shortfall: 0,
    cutPercent: 10,
    cutAfterEngineer: false,
    units: 5,
    own,
  };
  const booked = { booked: true, over: true, comparison };
  const loss = { expected: 550, actual: -20, difference: -570 };
  const earlyReceipt = {
    ...booked,
    over: false,
    comparison: {
      lines: [
        { key: "fee" as const, expected: 550, actual: 0, difference: -550 },
        { key: "travel" as const, expected: null, actual: -20, difference: -20 },
      ],
      result: loss,
    },
  };
  type OwnShare = Extract<CrewSplit, { kind: "preview" }>["own"];
  const withOwn = (share: Partial<NonNullable<OwnShare>>) =>
    buildCrewSettlement({ ...booked, split: { ...preview, own: { ...own, ...share } } });
  const onTour = buildCrewSettlement({
    ...booked,
    tour: {
      name: "Nordtour",
      result: { expected: 1400, actual: 1250.5, difference: -149.5 },
      gigs: 3,
      unbooked: 1,
    },
    split: preview,
  });
  const settled = buildCrewSettlement({
    ...booked,
    split: {
      kind: "settled",
      at: new Date("2026-11-20T12:00:00Z"),
      profit: 600,
      bandCut: 60,
      shortfall: 0,
      own: { amount: 250, fixed: 250, toInvoice: false },
    },
  });

  const withShortfall = buildCrewSettlement({
    ...booked,
    split: {
      kind: "settled",
      at: new Date("2026-11-20T12:00:00Z"),
      profit: 200,
      bandCut: 0,
      shortfall: 50,
      own: { amount: 250, fixed: null, toInvoice: true },
    },
  });

  const colorOf = (element: HTMLElement) => getComputedStyle(element).color;

  const { Story } = defineMeta({
    title: "Finance/CrewSettlementSection",
    component: CrewSettlementSection,
    args: { settlement: buildCrewSettlement({ ...booked, split: preview }) },
    parameters: asRole("crew"),
  });
</script>

<Story
  name="Preview"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByRole("table")).toBeVisible();
    await expect(canvas.getByText(String(de.versusPlan({ difference: "+50,00 €" })))).toBeVisible();
    const split = within(canvas.getByRole("region", { name: de.split }));
    await expect(split.getByText(String(de.bandCutPercent({ percent: "10" })))).toBeVisible();
    await expect(split.getByText(/^60,00/u)).toBeVisible();
    await expect(split.getByText(/^108,00/u)).toBeVisible();
    await expect(split.getByText(String(de.ownUnits({ count: 1, total: 5 })))).toBeVisible();
    await expect(split.queryByText(de.othersFirst)).toBeNull();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="Amounts for others come off first"
  args={{ settlement: withOwn({ amount: 75, othersFirst: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.ownUnits({ count: 1, total: 5 })))).toBeVisible();
    await expect(canvas.getByText(de.othersFirst)).toBeVisible();
  }}
/>

<Story
  name="At the minimum"
  args={{ settlement: withOwn({ amount: 150, minimum: 150 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.minimum({ amount: "150,00 €" })))).toBeVisible();
    await expect(canvas.queryByText(String(de.ownUnits({ count: 1, total: 5 })))).toBeNull();
  }}
/>

<Story
  name="At the minimum of a tour"
  args={{
    settlement: {
      ...onTour,
      split: { ...preview, own: { ...own, amount: 300, units: 2, mixed: 2, minimum: 150 } },
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.minimum({ amount: "2 × 150,00 €" })))).toBeVisible();
  }}
/>

<Story
  name="Fixed share"
  args={{ settlement: withOwn({ amount: 200, units: 0, fixed: 200 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.fixed({ amount: "200,00 €" })))).toBeVisible();
    await expect(canvas.queryByText(String(de.ownUnits({ count: 0, total: 5 })))).toBeNull();
  }}
/>

<Story
  name="Agreed to mix for nothing"
  args={{ settlement: withOwn({ amount: 0, units: 0, fixed: 0 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.fixed({ amount: "0,00 €" })))).toBeVisible();
  }}
/>

<Story
  name="Paid before the band cut"
  args={{ settlement: buildCrewSettlement({ split: { ...preview, cutAfterEngineer: true } }) }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(String(de.bandCutAfterEngineer({ percent: "10" }))),
    ).toBeVisible();
  }}
/>

<Story
  name="Settled"
  args={{ settlement: settled }}
  play={async ({ canvas }) => {
    const split = within(canvas.getByRole("region", { name: de.settled }));
    await expect(split.getByText(/^250,00/u)).toBeVisible();
    await expect(split.getByText(String(de.fixed({ amount: "250,00 €" })))).toBeVisible();
    await expect(split.getByText(de.keptByBand)).toBeVisible();
    await expect(split.queryByText(de.units)).toBeNull();
    await expect(split.queryByText(/Fehlbetrag/u)).toBeNull();
    await expect(split.queryByRole("link")).toBeNull();
  }}
/>

<Story
  name="On a tour"
  args={{ settlement: onTour }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.onTour({ tour: "Nordtour" })))).toBeVisible();
    const figures = within(canvas.getByRole("group", { name: de.tourFigures }));
    await expect(figures.getByText(/^1\.250,50/u)).toBeVisible();
    await expect(canvas.getByText(String(de.unbooked({ count: 1, total: 3 })))).toBeVisible();
    await expect(canvas.queryByRole("link")).toBeNull();
  }}
/>

<Story
  name="Before the gig"
  args={{
    settlement: buildCrewSettlement({
      comparison: { lines: [], result: { expected: 550, actual: 0, difference: -550 } },
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.getByText(String(de.planned({ amount: "550,00 €" })))).toBeVisible();
    await expect(canvas.getByText(de.later.gig)).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  }}
/>

<Story
  name="Estimate before the gig"
  args={{ settlement: buildCrewSettlement({ expected: { amount: 204, agreed: false } }) }}
  play={async ({ canvas }) => {
    const pay = within(canvas.getByRole("region", { name: de.expectedShare.label }));
    await expect(pay.getByText(/^204,00\s€$/u)).toBeVisible();
    await expect(pay.getByText(de.expectedShare.hint)).toBeVisible();
    await expect(pay.getByText(de.later.gig)).toBeVisible();
    await expect(pay.queryByText(de.onlyThisGig)).toBeNull();
  }}
/>

<Story
  name="Estimate still open"
  args={{ settlement: buildCrewSettlement({ expected: { amount: null, agreed: false } }) }}
  play={async ({ canvas }) => {
    const pay = within(canvas.getByRole("region", { name: de.expectedShare.label }));
    await expect(pay.getByText(de.expectedShare.open)).toBeVisible();
    await expect(pay.queryByText(/€/u)).toBeNull();
    await expect(pay.queryByText(de.expectedShare.hint)).toBeNull();
  }}
/>

<Story
  name="Agreed before the gig"
  args={{ settlement: buildCrewSettlement({ expected: { amount: 0, agreed: true } }) }}
  play={async ({ canvas }) => {
    const pay = within(canvas.getByRole("region", { name: de.agreedShare }));
    await expect(pay.getByText(/^0,00\s€$/u)).toBeVisible();
    await expect(pay.queryByText(de.expectedShare.hint)).toBeNull();
  }}
/>

<Story
  name="Before a tour is over"
  args={{
    settlement: { ...onTour, over: false, split: null, expected: { amount: 204, agreed: false } },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.onlyThisGig)).toBeVisible();
    await expect(canvas.getByText(de.later.tour)).toBeVisible();
    await expect(canvas.queryByText(de.later.gig)).toBeNull();
  }}
/>

<Story
  name="Early receipt before the gig"
  args={{ settlement: buildCrewSettlement(earlyReceipt) }}
  play={async ({ canvas }) => {
    const figures = canvas.getAllByText(/^-(?:20|570),00\s€$/u);
    await expect(figures.length).toBeGreaterThan(0);
    const total = within(canvas.getByRole("table")).getByRole("rowheader", { name: de.result });
    const row = within(canvas.getByRole("row", { name: new RegExp(`^${de.result}`, "u") }));
    for (const cell of row.getAllByRole("cell")) {
      await expect(colorOf(cell)).toBe(colorOf(total));
    }
    await expect(canvas.queryByText(/Plan$/u)).toBeNull();
    await expect(canvas.getAllByText(de.result)).toHaveLength(1);
  }}
/>

<Story
  name="Early receipt before a tour is over"
  args={{
    settlement: {
      ...onTour,
      ...earlyReceipt,
      tour: { name: "Nordtour", result: loss, gigs: 3, unbooked: 2 },
      split: null,
    },
  }}
  play={async ({ canvas }) => {
    const figures = within(canvas.getByRole("group", { name: de.tourFigures }));
    const plan = figures.getByText(/^550,00/u);
    await expect(colorOf(figures.getByText(/^-20,00/u))).toBe(colorOf(plan));
    await expect(colorOf(figures.getByText(/^-570,00/u))).toBe(colorOf(plan));
  }}
/>

<Story
  name="Passed without the band's yes"
  args={{ settlement: buildCrewSettlement({ over: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.queryByText(de.later.gig)).toBeNull();
  }}
/>

<Story
  name="Cancelled"
  args={{ settlement: buildCrewSettlement(), closed: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.queryByText(de.later.gig)).toBeNull();
  }}
/>

<Story
  name="Shortfall"
  args={{ settlement: buildCrewSettlement({ split: { ...preview, shortfall: 50 } }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.shortfall({ amount: "50,00 €" })))).toBeVisible();
  }}
/>

<Story
  name="Settled with a shortfall"
  args={{ settlement: withShortfall }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.shortfall({ amount: "50,00 €" })))).toBeVisible();
    await expect(canvas.getByText(de.bandCut)).toBeVisible();
    await expect(canvas.queryByText(de.keptByBand)).toBeNull();
  }}
/>

<Story
  name="Settled and not invoiced yet"
  args={{ settlement: withShortfall }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.submitInvoice })).toHaveAttribute(
      "href",
      "/finances?view=shares",
    );
  }}
/>

<Story
  name="Without a share"
  args={{ settlement: buildCrewSettlement({ split: { ...preview, own: null } }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noShare)).toBeVisible();
  }}
/>

<Story
  name="On a phone"
  args={{ settlement: onTour }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.own)).toBeVisible();
  }}
/>
