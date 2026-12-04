<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildLedgerEntry, buildPerson, buildReceipt } from "#lib/testing/financeFixtures.js";

  import EntryMeta from "./EntryMeta.svelte";

  const de = getIntlayer("EntryMeta", "de");
  const en = getIntlayer("EntryMeta", "en");

  const jonas = buildPerson();
  const receipt = buildReceipt();
  const paidByJonas = buildLedgerEntry({ direction: "expense", heldBy: jonas, receipt });

  const { Story } = defineMeta({
    title: "Finance/EntryMeta",
    component: EntryMeta,
    args: { entry: paidByJonas },
  });
</script>

<Story
  name="PaidOutOfPocket"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.paidBy({ name: jonas.name })))).toBeVisible();
    await expect(canvas.getByText(de.states.open)).toBeVisible();
    const link = canvas.getByRole("link", { name: String(de.openReceipt({ name: receipt.name })) });
    await expect(link).toHaveAttribute("href", `/finances/receipts/${paidByJonas.id}`);
  }}
/>

<Story
  name="BandAccount"
  args={{ entry: buildLedgerEntry({ heldBy: null }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.bandAccount)).toBeVisible();
    await expect(canvas.queryByText(de.states.open)).toBeNull();
    await expect(canvas.queryByRole("link")).toBeNull();
  }}
/>

<Story
  name="BandAccountExpenseStillToPay"
  args={{ entry: buildLedgerEntry({ direction: "expense", heldBy: null, payLater: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.bandAccount)).toBeVisible();
    await expect(canvas.getByText(de.states.open)).toBeVisible();
  }}
/>

<Story
  name="BandAccountExpensePaid"
  args={{
    entry: buildLedgerEntry({
      direction: "expense",
      heldBy: null,
      payLater: true,
      settledAt: new Date("2026-11-20T10:00:00Z"),
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.states.paid)).toBeVisible();
  }}
/>

<Story
  name="CashHeld"
  args={{ entry: buildLedgerEntry({ direction: "income", category: "merch", heldBy: jonas }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.cashWith({ name: jonas.name })))).toBeVisible();
    await expect(canvas.getByText(de.states.open)).toBeVisible();
  }}
/>

<Story
  name="LockedByACheck"
  args={{ locked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.locked)).toBeVisible();
  }}
/>

<Story
  name="NotLocked"
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.locked)).toBeNull();
  }}
/>

<Story
  name="PaidBack"
  args={{ entry: { ...paidByJonas, settledAt: new Date("2026-11-20T10:00:00Z") } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.states.paidBack)).toBeVisible();
  }}
/>

<Story
  name="ReceivedOnTheBandAccount"
  args={{
    entry: buildLedgerEntry({
      direction: "income",
      heldBy: null,
      settledAt: new Date("2026-11-20T10:00:00Z"),
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.states.received)).toBeVisible();
  }}
/>

<Story
  name="ReceivedInEnglish"
  globals={{ locale: "en" }}
  args={{
    entry: buildLedgerEntry({
      direction: "income",
      heldBy: null,
      settledAt: new Date("2026-11-20T10:00:00Z"),
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.states.received)).toBeVisible();
  }}
/>

<Story
  name="Mine"
  args={{ mine: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.paidByMe)).toBeVisible();
    await expect(canvas.queryByText(jonas.name, { exact: false })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(en.paidBy({ name: jonas.name })))).toBeVisible();
    await expect(canvas.getByText(en.states.open)).toBeVisible();
  }}
/>
