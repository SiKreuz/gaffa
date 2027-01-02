<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import {
    buildGigChoice,
    buildPerson,
    buildReceipt,
    buildOwnEntry,
    buildTour,
    onBand,
    onGig,
    onTour,
  } from "#lib/testing/financeFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import EntryList from "./EntryList.svelte";

  const de = getIntlayer("EntryList", "de");
  const en = getIntlayer("EntryList", "en");
  const deMeta = getIntlayer("EntryMeta", "de");

  const me = buildPerson();
  const mara = buildPerson({ name: "Mara" });
  const kabelsalat = buildGigChoice({ venue: { name: "Club Kabelsalat", city: "Leipzig" } });
  const replacedOn = buildGigChoice({ venue: { name: "Jazzkeller", city: "Jena" } });
  const herbst = buildTour({ name: "Herbsttour 2026" });
  const label = faker.lorem.words(2);

  const diesel = buildOwnEntry({
    direction: "expense",
    category: "travel",
    amount: 96.4,
    date: "2026-11-14",
    note: "Diesel Bus",
    heldBy: me,
    createdById: me.id,
    receipt: buildReceipt(),
    scope: onGig(kabelsalat),
  });
  const repaid = buildOwnEntry({
    direction: "expense",
    category: "catering",
    amount: 12,
    date: "2026-11-13",
    note: "",
    heldBy: me,
    createdById: me.id,
    settledAt: new Date("2026-11-20T10:00:00Z"),
    scope: onGig(kabelsalat),
  });
  const bus = buildOwnEntry({
    direction: "expense",
    category: "travel",
    amount: 270,
    date: "2026-10-01",
    note: "Mietbus",
    heldBy: me,
    createdById: me.id,
    scope: onTour(herbst),
  });
  const strings = buildOwnEntry({
    direction: "expense",
    category: "gear",
    amount: 64.9,
    date: "2026-09-20",
    note: "Saiten und Felle",
    heldBy: mara,
    createdById: mara.id,
    scope: onBand,
  });

  const longGig = buildGigChoice({
    venue: { name: faker.lorem.words(9), city: faker.location.city() },
  });
  const longEntry = buildOwnEntry({
    direction: "income",
    category: "merch",
    amount: 999_999.99,
    date: "2026-11-14",
    note: faker.lorem.words(14),
    heldBy: mara,
    scope: onGig(longGig),
  });

  function rightEdges(canvasElement: HTMLElement) {
    return [...canvasElement.querySelectorAll("li")].map((row) =>
      Math.round(row.lastElementChild?.getBoundingClientRect().right ?? 0),
    );
  }

  const { Story } = defineMeta({
    title: "Finance/EntryList",
    component: EntryList,
    args: { entries: [diesel, repaid], label, access: "own", userId: me.id },
  });
</script>

<Story
  name="FlagsMyMissingReceipt"
  args={{ entries: [diesel, bus, strings] }}
  play={async ({ canvas }) => {
    const [withReceipt, without, someoneElses] = canvas.getAllByRole("listitem");
    await expect(
      within(without ?? canvas.getByRole("list")).getByText(de.missingReceipt),
    ).toBeVisible();
    await expect(withReceipt).not.toHaveTextContent(de.missingReceipt);
    await expect(someoneElses).not.toHaveTextContent(de.missingReceipt);
  }}
/>

<Story
  name="WithScope"
  args={{ entries: [diesel, repaid, bus, strings], withScope: true }}
  play={async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: label });
    const [first, second, third, fourth] = within(list).getAllByRole("listitem");
    await expect(first).toHaveTextContent("Diesel Bus");
    await expect(within(first ?? list).getByText(deMeta.states.open)).toBeVisible();
    await expect(
      within(first ?? list).getByRole("link", { name: "Club Kabelsalat, Leipzig" }),
    ).toHaveAttribute("href", `/gigs/${kabelsalat.id}#settlement`);
    await expect(second).toHaveTextContent(de.categories.catering);
    await expect(within(second ?? list).getByText(deMeta.states.paidBack)).toBeVisible();
    await expect(
      within(third ?? list).getByRole("link", { name: "Herbsttour 2026" }),
    ).toHaveAttribute("href", `/tours/${herbst.id}#settlement`);
    await expect(fourth).toHaveTextContent(de.band);
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="TourForCrew"
  parameters={asRole("crew")}
  args={{ entries: [bus], withScope: true, access: "paidByMe" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Herbsttour 2026")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Herbsttour 2026" })).toBeNull();
  }}
/>

<Story
  name="GigForCrew"
  parameters={asRole("crew")}
  args={{
    entries: [diesel, strings].map((entry) => ({
      ...entry,
      scope: onGig(entry === diesel ? kabelsalat : replacedOn),
    })),
    withScope: true,
    access: "paidByMe",
    opens: (gigId) => gigId === kabelsalat.id,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Club Kabelsalat, Leipzig" })).toBeVisible();
    await expect(canvas.getByText("Jazzkeller, Jena")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: "Jazzkeller, Jena" })).toBeNull();
  }}
/>

<Story
  name="Everyone"
  args={{ entries: [bus, strings], withScope: true, mine: false }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(deMeta.paidBy({ name: "Mara" })))).toBeVisible();
    await expect(canvas.getByText(/^-64,90\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Editable"
  args={{ onedit: fn() }}
  play={async ({ canvas, userEvent, args }) => {
    const anyEntry = new RegExp(String(de.editEntry({ category: ".+", date: ".+" })), "u");
    const edit = canvas.getAllByRole("button", { name: anyEntry });
    await expect(edit).toHaveLength(1);
    await userEvent.click(edit[0] ?? canvas.getByRole("list"));
    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="LockedOnceFinanceTicksIt"
  args={{ entries: [{ ...diesel, filedAt: new Date("2026-11-20T10:00:00Z") }], onedit: fn() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deMeta.locked)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="SettledGig"
  args={{ entries: [{ ...bus, booksLocked: true }], onedit: fn() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Mietbus")).toBeVisible();
    await expect(canvas.queryByText(de.missingReceipt)).toBeNull();
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="RowsWithAndWithoutPencil"
  args={{
    entries: [diesel, { ...diesel, id: bus.id, booksLocked: true }],
    withScope: true,
    onedit: fn(),
  }}
  play={async ({ canvas }) => {
    const [editable, locked] = canvas
      .getAllByRole("listitem")
      .map((row) => within(row).getByText("Diesel Bus").parentElement?.offsetHeight);
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
    await expect(locked).toBe(editable);
  }}
/>

<Story
  name="SettledGigForFinance"
  args={{ entries: [{ ...bus, booksLocked: true }], access: "all", onedit: fn() }}
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  }}
/>

<Story
  name="FinanceStillEditsAFiledEntry"
  args={{
    entries: [{ ...diesel, filedAt: new Date("2026-11-20T10:00:00Z") }],
    access: "all",
    onedit: fn(),
  }}
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(deMeta.locked)).toBeNull();
    await expect(canvas.getByRole("button")).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ onedit: fn() }}
  play={async ({ canvas }) => {
    const name = String(en.editEntry({ category: en.categories.travel, date: "11/14" }));
    await expect(canvas.getByRole("button", { name })).toBeVisible();
  }}
/>

<Story
  name="ColumnsOnADesktop"
  args={{
    entries: [diesel, repaid, longEntry],
    withScope: true,
    mine: false,
    access: "all",
    onedit: fn(),
  }}
  parameters={asRole("finance")}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvasElement }) => {
    const rows = [...canvasElement.querySelectorAll("li")];
    await expect(new Set(rightEdges(canvasElement)).size).toBe(1);
    for (const row of rows) {
      await expect(row.lastElementChild?.textContent).toMatch(/€/u);
      await expect(row.getBoundingClientRect().height).toBeLessThan(60);
    }
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="LongEntryOnAPhone"
  args={{ entries: [longEntry, diesel], withScope: true, mine: false, access: "all", onedit: fn() }}
  parameters={asRole("finance")}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
