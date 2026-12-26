<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";
  import { buildYearBooks, exampleSettlements } from "#lib/testing/yearFixtures.js";

  import { gigPlace } from "../finance";
  import SettlementOverview from "./SettlementOverview.svelte";

  const de = getIntlayer("SettlementOverview", "de");
  const en = getIntlayer("SettlementOverview", "en");

  function defined<Value>(value: Value | null | undefined): Value {
    if (value === null || value === undefined) {
      throw new Error("the example year lacks a gig this story needs");
    }
    return value;
  }

  const books = exampleSettlements();
  const [first, , munich, posthalle] = books.gigs.map((gig) => defined(gig));
  const tour = defined(first?.tour);
  const travelling = {
    ...books,
    gigs: books.gigs.map((gig) =>
      gig.tour === null ? gig : { ...gig, expected: { ...gig.expected, travel: 75 } },
    ),
  };

  const nbsp = (text: string | null | undefined) => (text ?? "").replaceAll(" ", " ").trim();

  const cells = (row: HTMLElement) =>
    [...row.querySelectorAll("td")].map((cell) => nbsp(cell.textContent));

  const rowOf = (canvas: HTMLElement, name: string) => {
    const link = within(canvas).getByRole("link", { name });
    return defined(link.closest("tr"));
  };

  const group = (canvas: HTMLElement, name: string) => within(canvas).getByRole("region", { name });

  let earlier = $state<number | null>(null);

  const { Story } = defineMeta({
    title: "Finance/SettlementOverview",
    component: SettlementOverview,
    args: {
      books,
      previous: 2025,
      next: null,
      today: "2026-11-30",
      openPayouts: { amount: 1284, people: 4 },
    },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", { name: String(de.title({ year: "2026" })) }),
    ).toBeVisible();
    await expect(group(canvasElement, de.groups.toSettle)).toBeVisible();
    await expect(canvas.getByRole("table", { name: de.groups.toSettle })).toBeVisible();
    await expect(group(canvasElement, de.groups.upcoming)).toBeVisible();
    await expect(group(canvasElement, de.groups.settled)).toBeVisible();
    const munichRow = rowOf(canvasElement, "Backstage Club, München");
    await expect(cells(munichRow)).toStrictEqual(["+620,00 €", "+540,00 €", "-80,00 €"]);
    await expect(
      within(munichRow).getByText(
        `${String(de.entries({ count: 5 }))} · ${String(de.open({ count: 1 }))}`,
      ),
    ).toBeVisible();
  }}
/>

<Story
  name="KeepsScrollAndFocus"
  args={{ previous: 2025, next: 2027 }}
  play={async ({ canvas }) => {
    for (const name of [de.previous, de.next]) {
      await expect(canvas.getByRole("link", { name })).toHaveAttribute(
        "data-sveltekit-reset",
        "false",
      );
    }
  }}
/>

<Story
  name="FocusStaysOnTheArrowAtTheFirstYear"
  asChild
  beforeEach={() => {
    earlier = 2025;
  }}
  play={async ({ canvas }) => {
    const arrow = canvas.getByRole("link", { name: de.previous });
    await expect(arrow).not.toHaveAttribute("aria-disabled", "true");
    arrow.focus();

    earlier = null;

    await waitFor(() => expect(arrow).toHaveAttribute("aria-disabled", "true"));
    await expect(arrow).toHaveFocus();
  }}
>
  <SettlementOverview
    {books}
    previous={earlier}
    next={null}
    today="2026-11-30"
    openPayouts={{ amount: 1284, people: 4 }}
  />
</Story>

<Story
  name="Links to the settlement"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Backstage Club, München" })).toHaveAttribute(
      "href",
      `/gigs/${defined(munich).id}#settlement`,
    );
    await expect(canvas.getByRole("link", { name: tour.name })).toHaveAttribute(
      "href",
      `/tours/${tour.id}#settlement`,
    );
  }}
/>

<Story
  name="Tour with its gigs"
  play={async ({ canvasElement }) => {
    const tourRow = rowOf(canvasElement, tour.name);
    await expect(cells(tourRow)).toStrictEqual(["+1.130,00 €", "+910,00 €", "-220,00 €"]);
    await expect(within(tourRow).getByText(String(de.tourGigs({ count: 2 })))).toBeVisible();
    const toSettle = group(canvasElement, de.groups.toSettle);
    await expect(within(toSettle).getByText(gigPlace(defined(first)))).toBeVisible();
    await expect(within(toSettle).getByText(de.tourOwn)).toBeVisible();
  }}
/>

<Story
  name="Tour travel on its own line"
  args={{ books: travelling }}
  play={async ({ canvasElement }) => {
    const toSettle = within(group(canvasElement, de.groups.toSettle));
    const own = defined(toSettle.getByRole("rowheader", { name: de.tourOwn }).closest("tr"));
    await expect(cells(own)).toStrictEqual(["-150,00 €", "-180,00 €", "-30,00 €"]);
    const firstLine = defined(toSettle.getByText(gigPlace(defined(first))).closest("tr"));
    await expect(cells(firstLine)[0]).toBe("+520,00 €");
    await expect(cells(rowOf(canvasElement, tour.name))[0]).toBe("+980,00 €");
  }}
/>

<Story
  name="Without entries"
  play={async ({ canvasElement }) => {
    const row = rowOf(canvasElement, gigPlace(defined(posthalle)));
    await expect(within(row).getByText(de.noEntries)).toBeVisible();
    await expect(cells(row)).toStrictEqual(["+180,00 €", "–", "–"]);
  }}
/>

<Story
  name="Figures"
  play={async ({ canvasElement }) => {
    const figures = within(within(canvasElement).getByRole("group", { name: de.figures }));
    await expect(figures.getByText(de.toSettleCount).nextElementSibling).toHaveTextContent("3");
    const payouts = figures.getByRole("link", { name: new RegExp(de.openPayouts, "u") });
    await expect(payouts).toHaveAttribute("href", "/finances?view=todo&kind=invoices");
    await expect(nbsp(payouts.textContent)).toContain("1.284,00 €");
    await expect(nbsp(payouts.textContent)).toContain(String(de.toPeople({ count: 4 })));
  }}
/>

<Story
  name="OpenPayoutsWithoutLinkForMembers"
  parameters={asRole("viewer")}
  play={async ({ canvasElement }) => {
    const figures = within(within(canvasElement).getByRole("group", { name: de.figures }));
    await expect(figures.queryByRole("link", { name: new RegExp(de.openPayouts, "u") })).toBeNull();
    await expect(figures.getByText(de.openPayouts)).toBeVisible();
  }}
/>

<Story
  name="All settled"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const settled = group(canvasElement, de.groups.settled);
    await expect(within(settled).getAllByRole("link")).toHaveLength(3);
    const toggle = canvas.getByRole("button", { name: String(de.showAll({ count: "4" })) });
    await userEvent.click(toggle);
    await expect(within(settled).getAllByRole("link")).toHaveLength(4);
    await expect(toggle).toHaveAccessibleName(de.showFewer);
    await expect(toggle).toHaveFocus();
  }}
/>

<Story
  name="Empty"
  args={{ books: buildYearBooks({ year: 2026 }), openPayouts: { amount: 0, people: 0 } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.empty({ year: "2026" })))).toBeVisible();
  }}
/>

<Story
  name="Phone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    const row = rowOf(canvasElement, "Backstage Club, München");
    await expect(within(row).getByText("+620,00 €")).toBeVisible();
    await expect(within(row).getByText("+540,00 €")).toBeVisible();
    await expect(within(row).getByText("-80,00 €")).not.toBeVisible();
    for (const table of canvasElement.querySelectorAll("table")) {
      const box = defined(table.parentElement);
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: String(en.title({ year: "2026" })) }),
    ).toBeVisible();
    await expect(canvas.getByRole("region", { name: en.groups.toSettle })).toBeVisible();
  }}
/>
