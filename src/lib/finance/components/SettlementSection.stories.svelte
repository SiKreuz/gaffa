<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildLedgerEntry } from "#lib/testing/financeFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import SettlementSection from "./SettlementSection.svelte";

  const de = getIntlayer("SettlementSection", "de");
  const en = getIntlayer("SettlementSection", "en");
  const { validation } = getIntlayer("messages", "de");
  const deForm = getIntlayer("EntryForm", "de");
  const deSection = getIntlayer("Section", "de");

  const kabelsalat = [
    buildLedgerEntry({ direction: "income", category: "fee", amount: 800, date: "2026-11-16" }),
    buildLedgerEntry({ direction: "income", category: "merch", amount: 235, date: "2026-11-14" }),
    buildLedgerEntry({ direction: "expense", category: "travel", amount: 96.4 }),
    buildLedgerEntry({ direction: "expense", category: "travel", amount: 12 }),
    buildLedgerEntry({ direction: "expense", category: "travel", amount: 51.8 }),
    buildLedgerEntry({ direction: "expense", category: "catering", amount: 38.5 }),
  ];
  const [fee] = kabelsalat;

  const frozen = { income: 800, travel: 142, people: 4, at: new Date("2026-11-15T03:00:00Z") };

  const cells = (canvas: HTMLElement, name: string) =>
    [
      ...within(within(canvas).getByRole("table"))
        .getByRole("row", { name: new RegExp(`^${name}`, "u") })
        .querySelectorAll("th, td"),
    ].map((cell) => cell.textContent.trim().replaceAll("\u00A0", " "));

  const { Story } = defineMeta({
    title: "Finance/SettlementSection",
    component: SettlementSection,
    args: {
      entries: [],
      expected: { income: 800, travel: 142 },
      planned: null,
      date: "2026-11-14",
      errors: {},
    },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noEntries)).toBeVisible();
    await expect(canvas.getByText(String(de.planned({ amount: "658,00 €" })))).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
    await expect(canvas.getByRole("button", { name: de.add })).toBeVisible();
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
  name="AddEntry"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    await expect(canvas.getByRole("heading", { name: deForm.newTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("");
  }}
/>

<Story
  name="TakeOverFromEstimate"
  play={async ({ canvas, userEvent }) => {
    const takeOver = canvas.getByRole("group", { name: de.takeOver });
    await userEvent.click(
      within(takeOver).getByRole("button", { name: new RegExp(de.categories.travel, "u") }),
    );
    await expect(canvas.getByRole("combobox", { name: deForm.category })).toHaveValue("travel");
    await expect(canvas.getByRole("combobox", { name: deForm.direction })).toHaveValue("expense");
    await expect(canvas.getByRole("textbox", { name: deForm.amount })).toHaveValue("142");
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
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    await expect(canvas.getByText(validation.amountRequired)).toBeVisible();
  }}
/>

<Story
  name="RefreshEstimate"
  args={{ entries: kabelsalat, planned: frozen, editing: true }}
  play={async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByText(new RegExp(String(de.frozenAt({ date: "15.11.2026" })), "u")),
    ).toBeVisible();
    const refresh = canvas.getByRole("button", { name: de.refresh });
    await expect(refresh.closest("form")).toHaveAttribute("action", "?/refreshEstimate");
    await expect(canvasElement.querySelectorAll("form")).toHaveLength(1);
  }}
/>

<Story
  name="NoRefreshBeforeThePlanIsKept"
  args={{ entries: kabelsalat, editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.refresh })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  args={{ entries: kabelsalat, planned: frozen }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getAllByText(/^836,30\s€$/u)[0]).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.add })).toBeNull();
    await expect(canvas.queryByRole("group", { name: de.takeOver })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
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
    await expect(canvas.getByRole("columnheader", { name: en.actual })).toBeVisible();
  }}
/>
