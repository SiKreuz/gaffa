<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import {
    buildGigChoice,
    buildLedgerEntry,
    buildPerson,
    buildSettlement,
    buildTourGigBooks,
  } from "#lib/testing/financeFixtures.js";
  import { buildSettings } from "#lib/testing/fixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import TourSettlementSection from "./TourSettlementSection.svelte";

  const de = getIntlayer("TourSettlementSection", "de");
  const deActions = getIntlayer("EntryActions", "de");
  const en = getIntlayer("TourSettlementSection", "en");
  const deForm = getIntlayer("EntryForm", "de");
  const deMeta = getIntlayer("EntryMeta", "de");
  const deSplit = getIntlayer("SplitBlock", "de");
  const deSettled = getIntlayer("SettledSplit", "de");
  const deDialog = getIntlayer("SettleDialog", "de");

  const simon = buildPerson({ name: "Simon" });
  const me = buildPerson();
  const tourPage = `/tours/${faker.string.uuid()}`;

  const fee = (amount: number) => ({
    direction: "income" as const,
    category: "fee" as const,
    amount,
  });
  const cost = (amount: number) => ({
    direction: "expense" as const,
    category: "travel" as const,
    amount,
  });
  const gig = (city: string, date: string) =>
    buildGigChoice({ title: city, date, venue: { name: city, city: "" } });

  const dresden = buildTourGigBooks({
    ...gig("Dresden", "2026-10-02"),
    expected: { income: 600, travel: 100, support: null, rent: null },
    booked: [fee(780), cost(160)],
  });
  const erfurt = buildTourGigBooks({
    ...gig("Erfurt", "2026-10-03"),
    expected: { income: 300, travel: 100, support: null, rent: null },
    booked: [fee(150), cost(210)],
  });
  const jena = buildTourGigBooks({
    ...gig("Jena", "2026-10-04"),
    expected: { income: 520, travel: 70, support: null, rent: null },
    booked: [fee(890), cost(180)],
  });
  const bus = buildLedgerEntry({
    direction: "expense",
    category: "travel",
    amount: 270,
    date: "2026-10-01",
    note: "Mietbus",
    heldBy: simon,
    createdById: simon.id,
  });
  const herbsttour = { gigs: [dresden, erfurt, jena], entries: [bus], settlement: null };
  const parking = buildLedgerEntry({
    direction: "expense",
    category: "other",
    amount: 13,
    note: "Parken",
  });
  const unfuelled = {
    gigs: [
      { ...dresden, booked: [fee(780)] },
      { ...erfurt, booked: [fee(150)] },
      { ...jena, booked: [] },
    ],
    entries: [parking],
    settlement: null,
  };
  const unbooked = {
    gigs: herbsttour.gigs.map((stop) => ({ ...stop, booked: [] })),
    entries: [],
    settlement: null,
  };
  const anyEntry = new RegExp(String(de.editEntry({ category: ".+", date: ".+" })), "u");

  const cells = (canvas: HTMLElement, name: string) =>
    [
      ...within(within(canvas).getByRole("table"))
        .getByRole("row", { name: new RegExp(`^${name}`, "u") })
        .querySelectorAll("th, td"),
    ].map((cell) => cell.textContent.trim().replaceAll(" ", " "));

  const { Story } = defineMeta({
    title: "Finance/TourSettlementSection",
    component: TourSettlementSection,
    args: {
      books: herbsttour,
      date: "2026-10-02",
      today: "2026-10-05",
      people: [simon, me],
      userId: me.id,
      errors: {},
      members: [simon, me],
      settings: buildSettings({ bandCutPercent: 10, engineerMinimum: 150 }),
    },
  });
</script>

<Story
  name="InTheBooksUnticked"
  args={{ bookedCleared: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(de.bookedCleared);
  }}
/>

<Story
  name="Herbsttour"
  play={async ({ canvas, canvasElement }) => {
    const figures = canvas.getByRole("group", { name: de.figures });
    await expect(within(figures).getByText(/^1\.150,00\s€$/u)).toBeVisible();
    await expect(within(figures).getByText(/^1\.000,00\s€$/u)).toBeVisible();
    await expect(within(figures).getByText(/^-150,00\s€$/u)).toBeVisible();
    await expect(cells(canvasElement, "Erfurt")).toStrictEqual([
      "Erfurt Sa 3. Okt",
      "150,00 €",
      "210,00 €",
      "-60,00 €",
    ]);
    await expect(cells(canvasElement, de.total)).toStrictEqual([
      de.total,
      "1.820,00 €",
      "820,00 €",
      "+1.000,00 €",
    ]);
    await expect(canvas.queryByText(de.estimated)).toBeNull();
  }}
/>

<Story
  name="TourEntries"
  play={async ({ canvas, canvasElement }) => {
    const label = String(de.tourCosts({ what: "Mietbus" }));
    await expect(cells(canvasElement, label).slice(1)).toStrictEqual([
      "–",
      "270,00 €",
      "-270,00 €",
    ]);
    await expect(canvas.getByText(String(deMeta.paidBy({ name: "Simon" })))).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: label })).toBeVisible();
  }}
/>

<Story
  name="GigWithoutEntries"
  args={{
    books: { gigs: [dresden, erfurt, { ...jena, booked: [] }], entries: [bus], settlement: null },
  }}
  play={async ({ canvas, canvasElement }) => {
    await expect(cells(canvasElement, "Jena")[0]).toContain(de.estimated);
    await expect(cells(canvasElement, "Jena").slice(1)).toStrictEqual([
      "520,00 €",
      "–",
      "+520,00 €",
    ]);
    await expect(
      canvas.getByText(String(de.unbooked({ count: 1, total: 3, names: "Jena" }))),
    ).toBeVisible();
  }}
/>

<Story
  name="TravelPlannedOnTheTour"
  args={{ books: unfuelled }}
  play={async ({ canvas, canvasElement }) => {
    await expect(cells(canvasElement, de.categories.travel)[0]).toContain(de.estimated);
    await expect(cells(canvasElement, de.categories.travel).slice(1)).toStrictEqual([
      "–",
      "270,00 €",
      "-270,00 €",
    ]);
    await expect(cells(canvasElement, "Dresden").slice(2)).toStrictEqual(["0,00 €", "+780,00 €"]);
    await expect(cells(canvasElement, "Jena").slice(2)).toStrictEqual(["–", "+520,00 €"]);
    const figures = canvas.getByRole("group", { name: de.figures });
    await expect(within(figures).getByText(/^1\.150,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="TravelBookedReplacesTheEstimate"
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("rowheader", { name: new RegExp(`^${de.categories.travel}`, "u") }),
    ).toBeNull();
    await expect(canvas.queryByRole("group", { name: deActions.takeOver })).toBeNull();
  }}
/>

<Story
  name="TakeOverTheTourTravel"
  args={{ books: unfuelled }}
  play={async ({ canvas, userEvent }) => {
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    await userEvent.click(
      within(takeOver).getByRole("button", { name: new RegExp(de.categories.travel, "u") }),
    );
    const form = canvas.getByRole("heading", { name: deForm.newTitle }).closest("form");
    await expect(form).toHaveAttribute("action", "?/addEntry");
    await expect(canvas.getByRole("combobox", { name: deForm.category })).toHaveValue("travel");
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("270");
  }}
/>

<Story
  name="ViewerTakesNothingOver"
  args={{ books: unfuelled }}
  parameters={atPath(tourPage, "viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("rowheader", { name: new RegExp(`^${de.categories.travel}`, "u") }),
    ).toBeVisible();
    await expect(canvas.queryByRole("group", { name: deActions.takeOver })).toBeNull();
  }}
/>

<Story
  name="GigWithoutEntriesPaysItsSupport"
  args={{
    books: {
      gigs: [dresden, { ...jena, expected: { ...jena.expected, support: 120 }, booked: [] }],
      entries: [],
      settlement: null,
    },
  }}
  play={async ({ canvas, canvasElement }) => {
    await expect(cells(canvasElement, "Jena").slice(1)).toStrictEqual([
      "520,00 €",
      "120,00 €",
      "+400,00 €",
    ]);
    const figures = canvas.getByRole("group", { name: de.figures });
    await expect(within(figures).getByText(/^830,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ books: { gigs: [], entries: [], settlement: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noGigs)).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  }}
/>

<Story
  name="EditorAddsATourEntry"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deActions.add }));
    const form = canvas.getByRole("heading", { name: deForm.newTitle }).closest("form");
    await expect(form).toHaveAttribute("action", "?/addEntry");
    await expect(canvas.getByRole("combobox", { name: deForm.whoPaid })).toHaveValue("");
  }}
/>

<Story
  name="EditorEditsATourEntry"
  play={async ({ canvas, userEvent }) => {
    const label = String(de.editEntry({ category: de.categories.travel, date: "01.10." }));
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.getByRole("heading", { name: deForm.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("270");
  }}
/>

<Story
  name="Viewer"
  parameters={atPath(tourPage, "viewer")}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: deActions.add })).toBeNull();
    await expect(canvas.queryByRole("button", { name: anyEntry })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: deActions.addExpense }));
    await expect(canvas.getByRole("heading", { name: deForm.submitTitle })).toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ books: unfuelled }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("rowheader", { name: new RegExp(`^${en.categories.travel}`, "u") }),
    ).toBeVisible();
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: en.income })).toBeVisible();
    await expect(canvas.getByRole("rowheader", { name: en.total })).toBeVisible();
  }}
/>

<Story
  name="SplitPreview"
  args={{
    books: {
      ...herbsttour,
      gigs: herbsttour.gigs.map((stop) => ({ ...stop, played: [simon.id, me.id] })),
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: deSplit.title })).toBeVisible();
    await expect(
      canvas.getAllByText(String(deSplit.gigsPlayed({ count: 3, total: 3 }))),
    ).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: deSplit.settle })).toBeVisible();
  }}
/>

<Story
  name="SettlingLeavesOutAGigThatIsNotConfirmed"
  args={{
    books: { ...herbsttour, gigs: [dresden, { ...erfurt, confirmed: false }, jena] },
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deSplit.settle }));
    const dialog = within(canvas.getByRole("dialog", { name: deDialog.titleTour }));
    await expect(dialog.getByRole("group", { name: /^Dresden/u })).toBeVisible();
    await expect(dialog.queryByRole("group", { name: /^Erfurt/u })).toBeNull();
  }}
/>

<Story
  name="OverWithoutEntries"
  args={{ books: unbooked }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: deSplit.settle })).toBeVisible();
  }}
/>

<Story
  name="UnderwayWithoutEntries"
  args={{ books: unbooked, today: "2026-10-04" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="Settled"
  args={{ books: { ...herbsttour, settlement: buildSettlement() } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deSettled.settled)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: deActions.add })).toBeNull();
    await expect(canvas.queryByRole("button", { name: deActions.addExpense })).toBeNull();
    await expect(canvas.queryByRole("button", { name: anyEntry })).toBeNull();
  }}
/>

<Story
  name="SettledWithoutEntries"
  args={{ books: { ...unbooked, settlement: buildSettlement() } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(deSettled.settled)).toBeVisible();
    await expect(canvas.queryByText(de.estimated)).toBeNull();
    await expect(cells(canvasElement, "Jena").slice(1)).toStrictEqual([
      "0,00 €",
      "0,00 €",
      "0,00 €",
    ]);
  }}
/>

<Story
  name="SumsDontCollideOnASmallPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    const card = canvasElement.querySelector("section")?.getBoundingClientRect();
    for (const cell of canvasElement.querySelectorAll("td, dd")) {
      await expect(cell.getBoundingClientRect().right).toBeLessThanOrEqual((card?.right ?? 0) + 1);
    }
    const figures = [...(canvasElement.querySelector("dl")?.children ?? [])].map((figure) =>
      figure.getBoundingClientRect(),
    );
    for (const [index, figure] of figures.slice(1).entries()) {
      await expect(figure.top).toBeGreaterThanOrEqual(figures[index]?.bottom ?? 0);
    }
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
