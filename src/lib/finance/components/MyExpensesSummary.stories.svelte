<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildLedgerEntry, buildPerson, buildReceipt } from "#lib/testing/financeFixtures.js";

  import MyExpensesSummary from "./MyExpensesSummary.svelte";

  const de = getIntlayer("MyExpensesSummary", "de");
  const en = getIntlayer("MyExpensesSummary", "en");

  const lena = buildPerson();
  const entries = [
    buildLedgerEntry({ direction: "expense", heldBy: lena, amount: 84.2, receipt: null }),
    buildLedgerEntry({ direction: "expense", heldBy: lena, amount: 15.8, receipt: buildReceipt() }),
    buildLedgerEntry({ direction: "income", heldBy: lena, amount: 45, receipt: buildReceipt() }),
  ];

  const { Story } = defineMeta({
    title: "Finance/MyExpensesSummary",
    component: MyExpensesSummary,
    args: { entries, userId: lena.id },
  });
</script>

<Story
  name="OwedWithMissingReceipt"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.owedBack)).toBeVisible();
    await expect(canvas.getByText(/^100,00\s€$/u)).toBeVisible();
    await expect(canvas.getByText(String(de.missing({ count: 1 })))).toBeVisible();
    await expect(canvas.getByText(de.handIn)).toBeVisible();
    await expect(canvas.getByText(/^45,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Nothing"
  args={{ entries: [] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/^0,00\s€$/u)).toBeVisible();
    await expect(canvas.queryByText(de.handIn)).toBeNull();
    await expect(canvasElement).not.toHaveTextContent(String(de.missing({ count: 0 })));
    await expect(canvasElement).not.toHaveTextContent(String(de.missing({ count: 1 })));
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.owedBack)).toBeVisible();
  }}
/>

<Story
  name="OnASmallPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
