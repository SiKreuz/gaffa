<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import {
    buildLedgerEntry,
    buildPerson,
    buildReceipt,
    buildSettlement,
    buildTour,
  } from "#lib/testing/financeFixtures.js";
  import { buildSettings } from "#lib/testing/fixtures.js";
  import { onUpdate } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole, atPath } from "#lib/testing/roles.js";

  import SettlementSection from "./SettlementSection.svelte";

  const de = getIntlayer("SettlementSection", "de");
  const deActions = getIntlayer("EntryActions", "de");
  const en = getIntlayer("SettlementSection", "en");
  const { validation } = getIntlayer("messages", "de");
  const deForm = getIntlayer("EntryForm", "de");
  const deMeta = getIntlayer("EntryMeta", "de");
  const deSection = getIntlayer("Section", "de");
  const deSplit = getIntlayer("SplitBlock", "de");
  const dePanel = getIntlayer("SplitPanel", "de");
  const deSettled = getIntlayer("SettledSplit", "de");
  const deEngineerShare = getIntlayer("EngineerShareForm", "de");
  const deAdjust = getIntlayer("SettlementAdjustments", "de");

  const [lena, jonas, me] = [buildPerson(), buildPerson(), buildPerson()];
  const gigPage = `/gigs/${faker.string.uuid()}`;
  const receipt = buildReceipt();
  const longAct = faker.lorem.words(10);
  const huge = [
    buildLedgerEntry({
      direction: "income",
      category: "fee",
      amount: 999_999.99,
      date: "2026-11-16",
    }),
    buildLedgerEntry({
      direction: "expense",
      category: "travel",
      amount: 187.4,
      date: "2026-11-15",
    }),
  ];

  const kabelsalat = [
    buildLedgerEntry({ direction: "income", category: "fee", amount: 800, date: "2026-11-16" }),
    buildLedgerEntry({
      direction: "income",
      category: "merch",
      amount: 235,
      date: "2026-11-14",
      heldBy: lena,
    }),
    buildLedgerEntry({
      direction: "expense",
      category: "travel",
      amount: 96.4,
      date: "2026-11-14",
      heldBy: jonas,
      createdById: jonas.id,
      receipt,
    }),
    buildLedgerEntry({
      direction: "expense",
      category: "travel",
      amount: 12,
      date: "2026-11-14",
      heldBy: jonas,
      settledAt: new Date("2026-11-20T10:00:00Z"),
    }),
    buildLedgerEntry({
      direction: "expense",
      category: "travel",
      amount: 51.8,
      date: "2026-11-15",
      heldBy: me,
      createdById: me.id,
    }),
    buildLedgerEntry({ direction: "expense", category: "catering", amount: 38.5 }),
  ];
  const [fee] = kabelsalat;

  const frozen = {
    income: 800,
    travel: 142,
    support: null,
    rent: null,
    people: 4,
    at: new Date("2026-11-15T03:00:00Z"),
  };

  const cells = (canvas: HTMLElement, name: string) =>
    [
      ...within(within(canvas).getByRole("table"))
        .getByRole("row", { name: new RegExp(`^${name}`, "u") })
        .querySelectorAll("th, td"),
    ].map((cell) => cell.textContent.trim().replaceAll("\u00A0", " "));

  const twoEngineers = (jonasShare: number | null) => ({
    id: fakeId("gig"),
    engineers: [
      { id: jonas.id, share: jonasShare },
      { id: me.id, share: null },
    ],
    played: [lena.id, jonas.id, me.id],
  });
  let mixedByTwo = $state(twoEngineers(null));

  const { Story } = defineMeta({
    title: "Finance/SettlementSection",
    component: SettlementSection,
    args: {
      entries: [],
      expected: { income: 800, travel: 142, support: null, rent: null },
      lineup: [],
      planned: null,
      date: "2026-11-14",
      people: [lena, jonas, me],
      userId: me.id,
      errors: {},
      members: [lena, jonas, me],
      played: { id: fakeId("gig"), engineers: [], played: [lena.id, jonas.id, me.id] },
      settings: buildSettings({ bandCutPercent: 10, engineerMinimum: 150 }),
      settlement: null,
      tour: null,
      over: false,
      locked: false,
    },
  });
</script>

<Story
  name="InTheBooksUnticked"
  args={{ entries: kabelsalat, bookedCleared: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(de.bookedCleared);
  }}
/>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.getByText(String(de.planned({ amount: "658,00 €" })))).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
    await expect(canvas.getByRole("button", { name: deActions.add })).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ entries: kabelsalat, planned: frozen }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByText(/^836,30\s€$/u)[0]).toBeVisible();
    await expect(
      canvas.getByText(String(de.versusPlan({ difference: "+178,30 €" }))),
    ).toBeVisible();
    await expect(cells(canvasElement, de.categories.fee)).toStrictEqual([
      de.categories.fee,
      "800,00 €",
      "800,00 €",
      "0,00 €",
    ]);
    await expect(cells(canvasElement, de.categories.merch)).toStrictEqual([
      de.categories.merch,
      "–",
      "235,00 €",
      "+235,00 €",
    ]);
    await expect(cells(canvasElement, de.categories.travel)).toStrictEqual([
      de.categories.travel,
      "-142,00 €",
      "-160,20 €",
      "-18,20 €",
    ]);
    await expect(cells(canvasElement, de.result)).toStrictEqual([
      de.result,
      "658,00 €",
      "836,30 €",
      "+178,30 €",
    ]);
    const list = canvas.getByRole("list", { name: de.entries });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    await expect(within(list).getByText(fee?.note ?? "")).toBeVisible();
  }}
/>

<Story
  name="WhoPaid"
  args={{ entries: kabelsalat, planned: frozen }}
  play={async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: de.entries });
    await expect(within(list).getAllByText(deMeta.bandAccount)).toHaveLength(2);
    await expect(
      within(list).getByText(String(deMeta.cashWith({ name: lena.name }))),
    ).toBeVisible();
    await expect(
      within(list).getAllByText(String(deMeta.paidBy({ name: jonas.name }))),
    ).toHaveLength(2);
    await expect(within(list).getAllByText(deMeta.states.open)).toHaveLength(3);
    await expect(within(list).getByText(deMeta.states.paidBack)).toBeVisible();
    await expect(
      within(list).getByRole("link", { name: String(deMeta.openReceipt({ name: receipt.name })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="EditorSubmitsAReceipt"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deActions.addExpense }));
    await expect(canvas.getByRole("heading", { name: deForm.newTitle })).toBeVisible();
    await expect(canvas.getByRole("combobox", { name: deForm.whoPaid })).toHaveValue(me.id);
  }}
/>

<Story
  name="AddEntry"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deActions.add }));
    await expect(canvas.getByRole("heading", { name: deForm.newTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("");
  }}
/>

<Story
  name="TakeOverFromEstimate"
  play={async ({ canvas, userEvent }) => {
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    await userEvent.click(
      within(takeOver).getByRole("button", { name: new RegExp(de.categories.travel, "u") }),
    );
    await expect(canvas.getByRole("combobox", { name: deForm.category })).toHaveValue("travel");
    await expect(canvas.getByRole("combobox", { name: deForm.direction })).toHaveValue("expense");
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("142");
  }}
/>

<Story
  name="SupportFees"
  args={{
    entries: [
      ...kabelsalat,
      buildLedgerEntry({ direction: "expense", category: "support", amount: 150 }),
    ],
    expected: { income: 800, travel: 142, support: 200, rent: null },
  }}
  play={async ({ canvasElement }) => {
    await expect(cells(canvasElement, de.categories.support)).toStrictEqual([
      de.categories.support,
      "-200,00 €",
      "-150,00 €",
      "+50,00 €",
    ]);
    await expect(cells(canvasElement, de.result)).toStrictEqual([
      de.result,
      "458,00 €",
      "686,30 €",
      "+228,30 €",
    ]);
  }}
/>

<Story
  name="RentedVenue"
  args={{
    entries: [
      buildLedgerEntry({ direction: "income", category: "fee", amount: 980 }),
      buildLedgerEntry({ direction: "expense", category: "rent", amount: 300 }),
    ],
    expected: { income: 650, travel: null, support: null, rent: 300 },
  }}
  play={async ({ canvasElement }) => {
    await expect(cells(canvasElement, de.categories.fee)).toStrictEqual([
      de.categories.fee,
      "950,00 €",
      "980,00 €",
      "+30,00 €",
    ]);
    await expect(cells(canvasElement, de.categories.rent)).toStrictEqual([
      de.categories.rent,
      "-300,00 €",
      "-300,00 €",
      "0,00 €",
    ]);
  }}
/>

<Story
  name="TakeOverRent"
  args={{ expected: { income: 650, travel: null, support: null, rent: 300 } }}
  play={async ({ canvas, userEvent }) => {
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    await userEvent.click(
      within(takeOver).getByRole("button", { name: new RegExp(de.categories.rent, "u") }),
    );
    await expect(canvas.getByRole("combobox", { name: deForm.category })).toHaveValue("rent");
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("300");
  }}
/>

<Story
  name="TakeOverSupportFees"
  args={{
    expected: { income: 800, travel: 142, support: 230.5, rent: null },
    lineup: [
      { name: "Glasgarten", fee: 150 },
      { name: "Mondfabrik", fee: 80.5 },
    ],
  }}
  play={async ({ canvas, userEvent }) => {
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    const support = within(takeOver).getAllByRole("button", {
      name: new RegExp(de.categories.support, "u"),
    });
    await expect(support).toHaveLength(2);
    await userEvent.click(within(takeOver).getByRole("button", { name: /Mondfabrik/u }));
    await expect(canvas.getByRole("combobox", { name: deForm.category })).toHaveValue("support");
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("80,5");
    await expect(canvas.getByRole("textbox", { name: deForm.note })).toHaveValue("Mondfabrik");
  }}
/>

<Story
  name="EditEntry"
  args={{ entries: kabelsalat, editing: true }}
  play={async ({ canvas, userEvent }) => {
    const label = String(de.editEntry({ category: de.categories.fee, date: "16.11." }));
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.getByRole("heading", { name: deForm.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("800");
    await expect(canvas.getByRole("button", { name: deForm.delete })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { amount: validation.amountRequired } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deActions.add }));
    await expect(canvas.getByText(validation.amountRequired)).toBeVisible();
  }}
/>

<Story
  name="KeptEstimate"
  args={{ entries: kabelsalat, planned: frozen, editing: true }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(new RegExp(String(deAdjust.frozenAt({ date: "15.11.2026" })), "u")),
    ).toBeVisible();
    await expect(canvas.getByText(new RegExp(String(deAdjust.followsGig), "u"))).toBeVisible();
  }}
/>

<Story
  name="NoKeptDateBeforeThePlanIsKept"
  args={{ entries: kabelsalat, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(new RegExp(String(deAdjust.followsGig), "u"))).toBeNull();
  }}
/>

<Story
  name="FixingTheEngineerShare"
  args={{
    entries: kabelsalat,
    editing: true,
    errors: { engineerShare: validation.atMostCents },
    played: {
      id: fakeId("gig"),
      engineers: [{ id: jonas.id, share: 120 }],
      played: [lena.id, jonas.id],
    },
  }}
  play={async ({ canvas }) => {
    const field = canvas.getByRole("textbox", {
      name: String(deEngineerShare.label({ name: jonas.name })),
    });
    await expect(field).toHaveValue("120");
    await expect(field.closest("form")).toHaveAttribute("action", "?/engineerShare");
    await expect(field).toHaveAccessibleDescription(validation.atMostCents);
  }}
/>

<Story
  name="SavingTheEngineerShareCloses"
  args={{
    entries: kabelsalat,
    editing: true,
    played: {
      id: fakeId("gig"),
      engineers: [{ id: jonas.id, share: null }],
      played: [lena.id, jonas.id],
    },
  }}
  play={async ({ canvas, userEvent }) => {
    const label = String(deEngineerShare.label({ name: jonas.name }));
    await userEvent.type(canvas.getByRole("textbox", { name: label }), "80");
    await userEvent.click(
      canvas.getByRole("button", {
        name: new RegExp(`^${deEngineerShare.save}\\W*${jonas.name}$`, "u"),
      }),
    );

    await expect(canvas.queryByRole("textbox", { name: label })).toBeNull();
  }}
/>

<Story
  name="SavingOneOfTwoEngineerSharesKeepsTheOther"
  beforeEach={() => {
    mixedByTwo = twoEngineers(null);
    onUpdate(() => {
      mixedByTwo = twoEngineers(80);
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const fieldOf = (name: string) =>
      canvas.getByRole("textbox", { name: String(deEngineerShare.label({ name })) });
    await userEvent.type(fieldOf(me.name), "95,5");
    await userEvent.type(fieldOf(jonas.name), "80{Enter}");

    await expect(await canvas.findByText(deEngineerShare.saved)).toBeVisible();
    await expect(canvas.getAllByText(deEngineerShare.saved)).toHaveLength(1);
    await expect(fieldOf(jonas.name)).toHaveValue("80");
    await expect(fieldOf(me.name)).toHaveValue("95,5");
  }}
>
  {#snippet template(args)}
    <SettlementSection {...args} entries={kabelsalat} played={mixedByTwo} editing />
  {/snippet}
</Story>

<Story
  name="NoEngineerShareWithoutAnEngineer"
  args={{ entries: kabelsalat, editing: true }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("form[action='?/engineerShare']")).toBeNull();
  }}
/>

<Story
  name="Viewer"
  args={{ entries: kabelsalat, planned: frozen }}
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(/^836,30\s€$/u)[0]).toBeVisible();
    await expect(canvas.queryByRole("button", { name: deActions.add })).toBeNull();
    await expect(canvas.queryByRole("group", { name: deActions.takeOver })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
    await expect(canvas.getByRole("button", { name: deActions.addExpense })).toBeVisible();
  }}
/>

<Story
  name="BookingOnly"
  args={{ entries: kabelsalat, planned: frozen }}
  parameters={atPath(gigPage, "booking")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: deActions.add })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
    await expect(canvas.queryByRole("button", { name: deSplit.settle })).toBeNull();
    await expect(canvas.getByRole("button", { name: deActions.addExpense })).toBeVisible();
  }}
/>

<Story
  name="FinanceOnly"
  args={{ entries: kabelsalat, planned: frozen }}
  parameters={atPath(gigPage, "finance")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: deActions.add })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="ViewerSubmitsAReceipt"
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deActions.addExpense }));
    await expect(canvas.getByRole("heading", { name: deForm.submitTitle })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: deForm.paidMyself })).toBeChecked();
    await expect(canvas.getByRole("button", { name: deForm.submit })).toBeEnabled();
  }}
/>

<Story
  name="ViewerChangesOnlyTheirOwn"
  args={{ entries: kabelsalat, planned: frozen }}
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas, userEvent }) => {
    const own = String(de.editEntry({ category: de.categories.travel, date: "15.11." }));
    const anyEntry = new RegExp(String(de.editEntry({ category: ".+", date: ".+" })), "u");
    await expect(canvas.getAllByRole("button", { name: anyEntry })).toHaveLength(1);
    await userEvent.click(canvas.getByRole("button", { name: own }));
    await expect(canvas.getByRole("heading", { name: deForm.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("51,8");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ entries: kabelsalat, planned: frozen }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getAllByText(/^€836\.30$/u)[0]).toBeVisible();
    await expect(canvas.getByText(String(en.versusPlan({ difference: "+€178.30" })))).toBeVisible();
  }}
/>

<Story
  name="SplitPreview"
  args={{ entries: kabelsalat, planned: frozen }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: deSplit.title })).toBeVisible();
    await expect(canvas.getByRole("button", { name: deSplit.settle })).toBeVisible();
  }}
/>

<Story
  name="UpcomingWithoutEntries"
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="OverWithoutEntries"
  args={{ over: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: deSplit.title })).toBeVisible();
    await expect(canvas.getByRole("button", { name: deSplit.settle })).toBeVisible();
  }}
/>

<Story
  name="ViewerCannotSettle"
  args={{ over: true }}
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: deSplit.title })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: deSplit.settle })).toBeNull();
  }}
/>

<Story
  name="Settled"
  args={{ entries: kabelsalat, planned: frozen, settlement: buildSettlement(), locked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(deSettled.settled)).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
    await expect(canvas.queryByRole("button", { name: deActions.add })).toBeNull();
    await expect(canvas.queryByRole("button", { name: deActions.addExpense })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="OnATour"
  args={{ entries: kabelsalat, planned: frozen, tour: buildTour({ name: "Herbsttour 2026" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Herbsttour 2026" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: deSplit.title })).toBeNull();
  }}
/>

<Story
  name="OnATourLeavesTravelToTheTour"
  args={{ entries: kabelsalat, tour: buildTour() }}
  play={async ({ canvas, canvasElement }) => {
    await expect(cells(canvasElement, de.categories.travel)).toStrictEqual([
      de.categories.travel,
      "–",
      "-160,20 €",
      "-160,20 €",
    ]);
    await expect(cells(canvasElement, de.result).slice(0, 2)).toStrictEqual([
      de.result,
      "800,00 €",
    ]);
    await expect(canvas.getByText(dePanel.withTour, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="OnATourTakesNoTravelOver"
  args={{ tour: buildTour() }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.planned({ amount: "800,00 €" })))).toBeVisible();
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    await expect(
      within(takeOver).queryByRole("button", { name: new RegExp(de.categories.travel, "u") }),
    ).toBeNull();
  }}
/>

<Story
  name="LongSupportActOnAPhone"
  args={{
    expected: { income: 800, travel: 142, support: 150, rent: null },
    lineup: [{ name: longAct, fee: 150 }],
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const takeOver = canvas.getByRole("group", { name: deActions.takeOver });
    await expect(
      within(takeOver).getByRole("button", { name: new RegExp(longAct, "u") }),
    ).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="HugeAmountsStackOnAPhone"
  args={{ entries: huge, planned: frozen }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const table = canvasElement.querySelector("table");
    const card = canvasElement.querySelector("section");
    const right = card?.getBoundingClientRect().right ?? 0;
    for (const cell of table?.querySelectorAll("td") ?? []) {
      await expect(cell.getBoundingClientRect().right).toBeLessThanOrEqual(right + 1);
    }
    await expect(canvas.getAllByText(/^999\.999,99\s€$/u)[0]).toBeVisible();
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
