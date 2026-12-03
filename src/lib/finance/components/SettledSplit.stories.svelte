<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { hiddenValue, submittedActions } from "#lib/testing/dom.js";
  import { buildSettlement, buildShare } from "#lib/testing/financeFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import SettledSplit from "./SettledSplit.svelte";

  const de = getIntlayer("SettledSplit", "de");
  const en = getIntlayer("SettledSplit", "en");
  const messages = getIntlayer("messages", "de").errors;
  const anyTakeBack = new RegExp(String(de.takeBackOf({ name: ".+" })), "u");

  const first = buildShare({ amount: 150.53 });
  const shares = [first, buildShare({ amount: 150.53 })];
  const settlement = buildSettlement({
    at: new Date("2026-11-18T10:00:00Z"),
    by: "Lena",
    bandCut: 83.65,
    shares,
  });
  const paid = buildSettlement({
    ...settlement,
    shares: [{ ...first, paidAt: new Date("2026-11-20T10:00:00Z") }, ...shares.slice(1)],
  });

  const { Story } = defineMeta({
    title: "Finance/SettledSplit",
    component: SettledSplit,
    args: { settlement, profit: 384.71 },
  });
</script>

<Story
  name="Settled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.settled)).toBeVisible();
    await expect(canvas.getByText("am 18.11.2026 von Lena")).toBeVisible();
    const list = within(canvas.getByRole("list", { name: de.shares }));
    await expect(list.getByText(first.person.name)).toBeVisible();
    await expect(list.getAllByText(de.open)).toHaveLength(2);
    await expect(canvas.getByText(/^83,65\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Kept in the band"
  args={{
    settlement: buildSettlement({ ...settlement, shares: [{ ...first, amount: 0 }] }),
  }}
  play={async ({ canvas }) => {
    const list = within(canvas.getByRole("list", { name: de.shares }));
    await expect(list.getByText(first.person.name)).toBeVisible();
    await expect(list.queryByText(de.open)).toBeNull();
  }}
/>

<Story
  name="Reopen"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: de.reopen }));

    await expect(actions).toStrictEqual(["?/reopenSettlement"]);
  }}
/>

<Story
  name="Reopen refused"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: { section: "settlement", errors: { _: messages.sharePaid }, values: {} },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.reopen }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(messages.sharePaid);
  }}
/>

<Story
  name="Paid share"
  args={{ settlement: paid }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.paid)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.reopen })).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: anyTakeBack })).toHaveLength(1);
  }}
/>

<Story
  name="TakesBackAPayoutWithoutInvoice"
  args={{ settlement: paid }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const actions = submittedActions(canvasElement);
    const name = String(de.takeBackOf({ name: first.person.name }));
    await userEvent.click(canvas.getByRole("button", { name }));

    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name }));

    await expect(actions).toStrictEqual(["?/takeBackPayout"]);
    await expect(hiddenValue(canvasElement, "shareId")).toBe(first.id);
  }}
/>

<Story
  name="PaidThroughAnInvoice"
  args={{
    settlement: buildSettlement({
      ...settlement,
      shares: [{ ...first, paidAt: new Date("2026-11-20T10:00:00Z"), invoiced: true }],
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.paid)).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: String(de.takeBackOf({ name: first.person.name })) }),
    ).toBeNull();
  }}
/>

<Story
  name="TakeBackRefused"
  args={{ settlement: paid }}
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: { section: "settlement", errors: { _: messages.shareOnInvoice }, values: {} },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const name = String(de.takeBackOf({ name: first.person.name }));
    await userEvent.click(canvas.getByRole("button", { name }));

    await userEvent.click(within(canvas.getByRole("dialog")).getByRole("button", { name }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(messages.shareOnInvoice);
  }}
/>

<Story
  name="Shortfall"
  args={{
    settlement: buildSettlement({ bandCut: 0, shares: [buildShare({ amount: 150 })] }),
    profit: -80,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/230,00\s€/u)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ settlement: paid }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(first.person.name)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.reopen })).toBeNull();
    await expect(canvas.queryByRole("button", { name: anyTakeBack })).toBeNull();
  }}
/>

<Story
  name="English"
  args={{ settlement: paid }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^on .*2026 by Lena$/u)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.reopen })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: String(en.takeBackOf({ name: first.person.name })) }),
    ).toBeVisible();
  }}
/>
