<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { submittedActions, submittedJson } from "#lib/testing/dom.js";
  import {
    buildEntryItem,
    buildGigChoice,
    buildPerson,
    buildShareItem,
    onGig,
  } from "#lib/testing/financeFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import Payouts from "./Payouts.svelte";

  const de = getIntlayer("Payouts", "de");
  const en = getIntlayer("Payouts", "en");
  const messages = getIntlayer("messages", "de").errors;

  const kabelsalat = buildGigChoice({ venue: { name: "Club Kabelsalat", city: "Leipzig" } });
  const leipzig = onGig(kabelsalat);
  const [simon, lena, jonas, mara, tobi] = ["Simon", "Lena", "Jonas", "Mara", "Tobi"].map((name) =>
    buildPerson({ name }),
  );
  const share = (person = buildPerson()) =>
    buildShareItem({ person, amount: 150.53, scope: leipzig });
  const fuel = buildEntryItem({
    person: simon,
    note: "Benzin zweites Auto",
    amount: 51.8,
    scope: leipzig,
  });
  const merch = buildEntryItem({
    person: lena,
    direction: "income",
    category: "merch",
    note: "Merch bar",
    amount: 235,
    scope: leipzig,
  });
  const maraShare = buildShareItem({
    person: mara,
    amount: 150.53,
    scope: leipzig,
    paidAt: new Date("2026-11-19T10:00:00Z"),
    paidBy: "Lena",
  });
  const open = [
    share(simon),
    fuel,
    share(lena),
    merch,
    share(jonas),
    buildEntryItem({ person: jonas, note: "Diesel Bus", amount: 96.4, scope: leipzig }),
    buildEntryItem({ person: jonas, note: "Maut und Parken", amount: 12, scope: leipzig }),
    share(tobi),
  ];

  const longPerson = buildPerson({ name: "Maximilian Alexander von Hohenzollern-Sigmaringen" });
  const longOpen = [
    share(longPerson),
    buildEntryItem({
      person: longPerson,
      note: "Anzahlung Hotel für die gesamte Herbsttour inklusive Frühstück",
      amount: 642,
      scope: leipzig,
    }),
  ];

  const { Story } = defineMeta({
    title: "Finance/Payouts",
    component: Payouts,
    args: { payouts: { open, paid: [maraShare] } },
  });

  const card = (canvas: HTMLElement, name: string) =>
    within(within(canvas).getByRole("region", { name }));
</script>

<Story
  name="Open"
  play={async ({ canvas, canvasElement }) => {
    const toPay = String(de.openToPay({ amount: "611,79 €" }));
    const toCollect = String(de.toCollect({ amount: "84,47 €" }));
    await expect(canvas.getByText(`${toPay} · ${toCollect}`)).toBeVisible();
    const simonCard = card(canvasElement, "Simon");
    await expect(simonCard.getByText(/^202,33\s€$/u)).toBeVisible();
    await expect(simonCard.getByText(de.toPay)).toBeVisible();
    await expect(simonCard.getByText("Benzin zweites Auto")).toBeVisible();
    const links = simonCard.getAllByRole("link", { name: "Club Kabelsalat, Leipzig" });
    await expect(links).toHaveLength(2);
    await expect(links[0]).toHaveAttribute("href", `/gigs/${kabelsalat.id}#settlement`);
  }}
/>

<Story
  name="Owes the band"
  play={async ({ canvasElement }) => {
    const lenaCard = card(canvasElement, "Lena");
    await expect(lenaCard.getByText(/^-84,47\s€$/u)).toBeVisible();
    await expect(lenaCard.getByText(de.owesBand)).toBeVisible();
    await expect(lenaCard.getByText(/^-235,00\s€$/u)).toBeVisible();
    await expect(lenaCard.getByRole("button", { name: de.collected })).toBeVisible();
  }}
/>

<Story
  name="Tick one item"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    const items = submittedJson(canvasElement, "items");
    await userEvent.click(
      canvas.getByRole("button", { name: de.markPaid({ item: "Benzin zweites Auto, Simon" }) }),
    );

    await expect(actions).toStrictEqual(["?/markPaid"]);
    await expect(items).toStrictEqual([[{ kind: "entry", id: fuel.id }]]);
  }}
/>

<Story
  name="Ticks are easy to tap on a phone"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    const ticks = [
      canvas.getByRole("button", { name: de.markPaid({ item: "Benzin zweites Auto, Simon" }) }),
      canvas.getByRole("button", { name: de.undo({ item: `${de.share}, Mara` }) }),
    ];
    for (const tick of ticks) {
      await expect(tick.getBoundingClientRect().height).toBeGreaterThanOrEqual(40);
    }
  }}
/>

<Story
  name="Tick everything for a person"
  play={async ({ canvasElement, userEvent }) => {
    const items = submittedJson(canvasElement, "items");
    await userEvent.click(card(canvasElement, "Jonas").getByRole("button", { name: de.allPaid }));

    await expect(items).toHaveLength(1);
    await expect(items[0]).toHaveLength(3);
  }}
/>

<Story
  name="Undo"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const paid = within(canvas.getByRole("region", { name: de.recentlyPaid }));
    await expect(
      paid.getByText(String(de.paidStamp({ date: "19.11.2026", name: "Lena" }))),
    ).toBeVisible();
    const actions = submittedActions(canvasElement);
    const items = submittedJson(canvasElement, "items");
    await userEvent.click(
      paid.getByRole("button", { name: de.undo({ item: `${de.share}, Mara` }) }),
    );

    await expect(actions).toStrictEqual(["?/markUnpaid"]);
    await expect(items).toStrictEqual([[{ kind: "share", id: maraShare.id }]]);
  }}
/>

<Story
  name="Show older"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.showOlder })).toHaveAttribute(
      "href",
      "/finances/payouts?paid=all",
    );
  }}
/>

<Story
  name="All paid items"
  args={{ allPaid: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.allPaidHint)).toBeVisible();
    await expect(canvas.queryByText(de.recentlyPaidHint)).toBeNull();
    await expect(canvas.getByRole("link", { name: de.showRecent })).toHaveAttribute(
      "href",
      "/finances/payouts",
    );
  }}
/>

<Story
  name="Refused"
  args={{ errors: { _: messages.invalidRequest } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(messages.invalidRequest);
  }}
/>

<Story
  name="BookingOnly"
  parameters={asRole("booking")}
  play={async ({ canvas }) => {
    await expect(canvas.queryAllByRole("button")).toStrictEqual([]);
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas, canvasElement }) => {
    await expect(card(canvasElement, "Simon").getByText(/^202,33\s€$/u)).toBeVisible();
    await expect(canvas.queryAllByRole("button")).toStrictEqual([]);
  }}
/>

<Story
  name="Empty"
  args={{ payouts: { open: [], paid: [] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
    await expect(canvas.queryByRole("region", { name: de.recentlyPaid })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvasElement }) => {
    await expect(card(canvasElement, "Lena").getByText(en.owesBand)).toBeVisible();
  }}
/>

<Story
  name="LongNameOnASmallPhone"
  args={{ payouts: { open: longOpen, paid: [] } }}
  parameters={asRole("finance")}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    for (const heading of canvasElement.querySelectorAll("h2")) {
      await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
    }
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
